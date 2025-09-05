import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import {
    ChatMessageServiceProxy,
    ChatUsersServiceProxy,
    ConnectedUsers,
    ConnectedUsersDto,
    ConnectedUsersServiceProxy,
    MessageDto,
    MessageServiceProxy,
    SessionServiceProxy,
    SubscriptionDto,
    SubscriptionServiceProxy,
    UserServiceProxy,
} from '@shared/service-proxies/service-proxies';
import { NotificationService } from '@shared/services/notification.service';
import { AppSessionService } from '@shared/session/app-session.service';
import { Subscription } from 'rxjs';
import * as dayjs from 'dayjs';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-chat',
    templateUrl: './chat.component.html',
    styleUrls: ['./chat.component.less'],
})
export class ChatComponent implements OnInit {
    @ViewChild('List', { read: ElementRef }) List: ElementRef;

    userId: number;
    userName: string;
    connectionId: string;

    groupId: number;
    groupName: string;
    message: string;
    subscriptions: Subscription[] = [];

    receivedMessages: MessageData[] = [];
    userMessagesStatus: UserMessagesStatus[] = [];
    userSubscriptions: SubscriptionDto[] = [];

    newMessage: MessageData = {
        message: '',
        toUser: '',
        userName: '',
        dateTime: undefined,
    };

    selectedDestination: string = '';
    selectedTextDestination: string = '';

    userList: ConnectedUsers[] = [];
    interval: NodeJS.Timeout;

    fromUserId: number = 0;
    isAdmin: boolean = false;
    toUserId: number = 0;
    userSelected: boolean = true;
    selectedUserId: number = 0;
    emptyMessage: boolean = false;
    focusUser: number = -1;

    constructor(
        private _notificationService: NotificationService,
        private _chatMessagesService: ChatMessageServiceProxy,
        private _sessionService: AppSessionService,
        private _appSessionService: SessionServiceProxy,
        private _connectedService: ConnectedUsersServiceProxy,
        private _chatUsersService: ChatUsersServiceProxy,
        private _userService: UserServiceProxy,
        private _subscriptionService: SubscriptionServiceProxy,
        private _route: ActivatedRoute,
        private readonly messageService: MessageServiceProxy
    ) {
        this.userName = _sessionService.getUserFirstName.toString();
        this.userId = _sessionService.userId;
        _connectedService.getByUserId(this.userId).subscribe((response) => {
            this.connectionId = response.connectionId;
        });
    }

    scrollToBottom() {
        setTimeout(() => {
            this.List.nativeElement.scrollTo(
                0,
                this.List.nativeElement.scrollHeight
            );
        }, 0);
    }

    ngOnInit(): void {
        let subscriptionUS = this._subscriptionService.getAllSubscribedUser().subscribe((resp) => this.userSubscriptions = resp);
        this.subscriptions.push(subscriptionUS);
        
        this._userService
            .getNotAdminRolesByUserId(this.userId)
            .subscribe((roles) => {
                if (
                    roles[0].name.match('Super Admin') ||
                    roles[0].name.match('Admin')
                ) {
                    this.isAdmin = true;
                }
            });

        if (!this._notificationService.connected) {
            this._notificationService.hub_connect();
        } else {
            this._notificationService.hub_disconnect();
        }

        let adminSubs = this._appSessionService
            .isAdminOrSuperAdmin()
            .subscribe((respAdmin) => {
                this.isAdmin = respAdmin;

                if (!respAdmin) {
                    this._chatUsersService
                        .getAll()
                        .subscribe((resp) => {
                            resp.forEach((item) => {
                                this._userService
                                    .getNotAdminRolesByUserId(item.userId)
                                    .subscribe((rr) => {
                                        if (
                                            rr[0].name.startsWith('Admin') ||
                                            rr[0].name.startsWith('Super')
                                        ) {
                                            this._connectedService
                                                .getByUserId(item.userId)
                                                .toPromise()
                                                .then((response) => {
                                                    this.selectDestination(
                                                        response.connectionId
                                                    );
                                                    this.toUserId = item.userId;
                                                });
                                        }
                                    });
                            });
                        });
                }
            });

        this.subscriptions.push(adminSubs);

        this.getList();

        let subscription2 =
            this._notificationService.realTime_MessageReceived.subscribe(
                (receivedMessage) => {                    
                    this.receivedMessages.push(receivedMessage);
                    this.scrollToBottom();
                }
            );
        this.subscriptions.push(subscription2);

        this._notificationService.notify_itemsChanged.emit(0);

        let subscription1 =
            this._notificationService.realTime_MessageToUser.subscribe(
                (receivedMessage) => {
                    if (
                        receivedMessage.toUser == this.connectionId ||
                        receivedMessage.userId == this.userId.toString()
                    ) {
                        this.focusUser = Number(receivedMessage.userId); //Boolean(this.findInUserList(Number(receivedMessage.userId)));
                        this.receivedMessages.push(receivedMessage);
                        this.userMessagesStatus = this.userMessagesStatus.map(item => {
                            const isTheSameUserId = item.userId.toString() === receivedMessage?.userId;
                            const isNotTheUserSelected = receivedMessage?.userId !== this.selectedUserId.toString();
                            
                            if(isTheSameUserId && isNotTheUserSelected){
                                return { ...item, newMessages: item.newMessages + 1 }
                            }

                            return item;
                        })
                        this.scrollToBottom();
                    }
                }
            );

        this.subscriptions.push(subscription1);

        this._appSessionService
            .getCurrentLoginInformations()
            .toPromise()
            .then((resp) => {
                this.userName = resp.user.name;

                /*let chatSubscription = this._chatMessagesService
    .getNewMessagesByUserId(resp.user.id)
    .subscribe((resp) => {
      resp.forEach((item) => {
        this.newMessage.dateTime = item.sent.toDate();
        this.newMessage.message = item.message;
        this.newMessage.toUser = item.toUser;
        this.newMessage.toUserId = item.toUserId;
        this.newMessage.userId = item.userId.toString();
        this.newMessage.userName = item.userName;

        this.receivedMessages.push(this.newMessage);
      });
  });

  this.subscriptions.push(chatSubscription);*/
            });

        let routeSub = this._route.params.subscribe((params) => {
            this.fromUserId = params['id']; //log the value of id
            if (this.fromUserId > 0) {
                this.loadMessageByUserId(this.fromUserId);
            }
        });

        this.subscriptions.push(routeSub);
    }

    getList() {        
        
        let subscription3 =
            this._notificationService.realTime_UsersList.subscribe(() => {
                this.userList = [];
                // this.userList = this._notificationService.connectedList;
                
                this._chatUsersService
                .getAll()
                .subscribe(async (resp) => {
                        const ids = new Set();

                        for (const item of resp) {
                            //const result = await this._subscriptionService.getByUserId(item.userId).toPromise();
                            const result = this.userSubscriptions.find(x => x.userId = item.userId);

                                if (
                                result.type !== 'Unsubscribed' &&
                                item.userId != this.userId &&
                                !ids.has(item.userId)
                            ) {
                                ids.add(item.userId);
                                this.userList.push(item);
                            }
                        }

                        let keepGoing = true;
                        resp.forEach((item) => {
                            if (
                                item.userId != this.userId &&
                                keepGoing &&
                                this.fromUserId == 0
                            ) {
                                this.selectDestination(item.connectionId);
                                keepGoing = false;
                            }

                            //this.loadMessageByUserId(resp.items[0].userId);
                        });

                        for (const item of this.userList) {
                            let newItemSubscription = this._chatMessagesService
                                .getMessageQtyByUserId(item.userId)
                                .subscribe((response) => {
                                    console.log({ messagesQty: response })
                                    this.userMessagesStatus.push({
                                        userId: item.userId,
                                        newMessages: response,
                                    });
                                });

                            this.subscriptions.push(newItemSubscription);

                            //this.userMessagesStatus.find(x => x.userId == this.userId).newMessages
                        }
                    });
            });
        this.subscriptions.push(subscription3);
    }

    findInUserList(userId: number) {        
        if (
            this.userMessagesStatus.find((item) => item.userId === userId) !=
            undefined
        ) {
            return this.userMessagesStatus.find(
                (item) => item.userId === userId
            ).newMessages;
        }
        return 0;
    }

    getDayjs(date: Date): dayjs.Dayjs {
        return dayjs(date);
    }

    selectDestination(event: any) {
        this.selectedDestination = event;
        this.userSelected = true;
        this.focusUser = -1;

        this._connectedService.getByConnectionId(event).subscribe((resp) => {
            this.selectedUserId = resp.userId;
            this._chatMessagesService
                .getMessagesByUserId(this.userId, resp.userId)
                .subscribe((response) => {
                    this.receivedMessages = [];

                    response.forEach((msg) => {
                        const newMessage: MessageData = {
                            message: msg.message,
                            userName: msg.userName,
                            groupName: msg.groupName,
                            dateTime: msg.sent.toDate(),
                            toUser: msg.toUser,
                            toUserId: msg.toUserId,
                            userId: msg.userId.toString(),
                        };

                        msg.newMessage = false;

                        this._chatMessagesService.update(msg).subscribe();

                        this.receivedMessages.push(newMessage);
                    });

                    let newItemSubscription2 = this._chatMessagesService
                        .getMessageQtyByUserId(resp.userId)
                        .subscribe((response) => {
                            this.userMessagesStatus = this.userMessagesStatus.map(item => {
                                if(resp.userId === item.userId){
                                    return { ...item, newMessages: 0 };
                                }

                                return item;
                            })
                        });
                    this.subscriptions.push(newItemSubscription2);
                    this.scrollToBottom();
                });
        });
    }

    loadMessageByUserId(userId: number) {
        this._connectedService.getByUserId(userId).subscribe((resp) => {
            this.selectedDestination = resp.connectionId;
        });
        this._chatMessagesService
            .getMessagesByUserId(this.userId, userId)
            .subscribe((response) => {
                this.receivedMessages = [];

                response.forEach((msg) => {
                    const newMessage: MessageData = {
                        message: msg.message,
                        userName: msg.userName,
                        groupName: msg.groupName,
                        dateTime: msg.sent.toDate(),
                        toUser: msg.toUser,
                        toUserId: msg.toUserId,
                        userId: msg.userId.toString(),
                    };

                    this.receivedMessages.push(newMessage);
                });
            });
    }

    joinToGroup() {
        this._notificationService.hub_joinToGroup(
            this.groupName,
            this.userName
        );
    }

    resetCounter() {
        this._notificationService.resetMessageCounter();
    }

    handleKeyboardEvent(event) {
        //console.log('keycode '+event.keyCode);
        if (event.keyCode === 13 && this.message.length > 0) {
            this.sendMessage();
        }
    }

    disconnect() {
        this._connectedService
            .getByUserId(this.userId)
            .subscribe((response) => {
                let disconnectedUser: ConnectedUsersDto;
                disconnectedUser.id = response.id;
                disconnectedUser.name = response.name;
                disconnectedUser.connectionId = response.connectionId;
                disconnectedUser.userId = response.userId;
                disconnectedUser.online = false;

                this._connectedService
                    .update(disconnectedUser)
                    .subscribe((user) => {
                        this._notificationService.hub_disconnect();
                    });
            });
    }

    async sendMessage() {
        if (!this.message) {
            this.emptyMessage = true;
            return;
        }

        if (!this._notificationService.connected) {
            this._notificationService.hub_connect();
        }

        if (this._notificationService.connected) {
            this.emptyMessage = false;

            let _toUserId;

            if (!this.isAdmin) {
                _toUserId = this.toUserId;
            } else {
                if (!this.selectedDestination) {
                    this.userSelected = false;
                    return;
                }
                _toUserId = this.userList.find(
                    (x) => x.connectionId == this.selectedDestination[0]
                ).userId;
            }

            console.log('to Uaser ' + _toUserId);

            const newMessage: MessageData = {
                message: this.message,
                userName: this._sessionService.getUserFullName().toString(),
                groupName: this.groupName,
                dateTime: new Date(),
                toUser: Array.isArray(this.selectedDestination)
                    ? this.selectedDestination[0]
                    : this.selectedDestination,
                toUserId: _toUserId,
                userId: this.userId.toString(),
            };

            this._notificationService.hub_sendMessage(newMessage);

            let messageToSave: MessageDto = {} as MessageDto;
            messageToSave = Object.assign(messageToSave, newMessage);
            messageToSave.sent = this.getDayjs(new Date());

            this._chatMessagesService.create(messageToSave).subscribe();

            this._userService
                .get(newMessage.toUserId)
                .toPromise()
                .then((resp) => {
                    this.messageService
                        .sendEmailNotification(
                            resp.emailAddress,
                            this.userId,
                            newMessage.userName,
                            newMessage.dateTime.toDateString(),
                            newMessage.message
                        )
                        .toPromise();
                });

            this.message = '';
        } else {
            this._notificationService.hub_connect();
        }
    }

    resetChatNotifications() {
        let msgSubs = this._chatMessagesService
            .getNewMessagesByUserId(this.userId)
            .subscribe((resp1) => {
                resp1.forEach((resp) => {
                    resp.newMessage = false;
                    this._chatMessagesService.update(resp).subscribe();
                });
            });
        this.subscriptions.push(msgSubs);
    }

    /*
sendMessageToGroup(){
  this._notificationService.hub_sendMessageToGroup(this.userName, this.groupName, this.message);
}

endMessageToUser(){
  this._notificationService.hub_sendMessageToUser(this.userName,  this.selectDestination[0], this.message);
}*/
}

interface MessageData {
    message: string;
    groupName?: string;
    toUser: string;
    toUserId?: number;
    userName: string;
    dateTime: Date;
    userId?: string;
}

interface UserMessagesStatus {
    userId: number;
    newMessages: number;
}
