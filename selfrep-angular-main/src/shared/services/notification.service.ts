import { EventEmitter, Injectable, OnDestroy, Output } from '@angular/core';
import { HubConnection } from '@aspnet/signalr';
import { AppConsts } from '@shared/AppConsts';
import { ChatUsersServiceProxy, ConnectedUsers, ConnectedUsersDto, ConnectedUsersServiceProxy} from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { AppSessionService } from '@shared/session/app-session.service';
import { MessageServiceProxy } from './../service-proxies/service-proxies';
import { connection } from 'jquery';

@Injectable({
  providedIn: 'root'
})

export class NotificationService implements OnDestroy {
  @Output() notify_itemsChanged: EventEmitter<number> = new EventEmitter();
  @Output() realTime_Connected: EventEmitter<boolean> = new EventEmitter();
  @Output() realTime_MessageReceived: EventEmitter<MessageData> = new EventEmitter();
  @Output() realTime_MessageToUser: EventEmitter<MessageData> = new EventEmitter();
  @Output() realTime_UsersList: EventEmitter<boolean> = new EventEmitter();

  public items: any[] = [];
  // session
  tenantId: number = 0;
  userId: number = 0;
  // real-time
  hubConnection: HubConnection;
  connected: boolean = false;
  isConnecting: boolean = false;
  HUB_NAME: string = 'signalr-appHub'; // lower camel case name \w signalr- prefix, see backend startup.cs
  // hub method names
  GET_MESSAGE: string = "getMessage";
  SEND_MESSAGE: string = "sendMessage";

  JOIN_GROUP: string = "joinToGroup";
  LEFT_GROUP: string = "leftGroup";

  subscriptions: Subscription[] = [];

  notificationQty: number = 0;
  usersList: string[] = [];
  public connectedList: ConnectedUsers[] = [];

  constructor(
    private _messageService: MessageServiceProxy,
    private _connectedUsers: ConnectedUsersServiceProxy,
    private _chatUsersService: ChatUsersServiceProxy,
    private _session: AppSessionService,) {
    // session
    this.tenantId = this._session.tenantId ?? undefined;
    this.userId = this._session.userId ?? undefined;

    abp.event.on('abp.notifications.received', (userNotification) => {

    });

  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  initialize(): void {
    //
    // notifications
    //

    //this.defaultSubscriptions();
    //this.loadData();
    //
    // real-time
    //
    this.hub_register_events();
  }

  hub_register_events(): void {
    // register connected
    abp.event.on('appHub.connected', () => {
      this.connected = true;
      this.isConnecting = false;
      this.realTime_Connected.emit(this.connected);
      abp.log.debug('Connection open!');
    });
  }

  // real-time - methods
  hub_connect(): void {
    if (!this.connected && !this.isConnecting) {
        this.isConnecting = true;
        //
        // abp real-time messages hook
        // TODO: find alternative way to do this (Angular only without JQuery)
        //
        let url = AppConsts.appBaseUrl + '/assets/abp/abp.signalr-client.js';
        jQuery.getScript(url, () => {
            let that = this;
            let hub_Url = abp.appPath + that.HUB_NAME;
            abp.signalr.startConnection(hub_Url, (hubConnection: HubConnection) => {
                // keep reference hub
                that.hubConnection = hubConnection;
                // register incoming messages

                that.hubConnection.on(that.GET_MESSAGE, (message) => {


                    if (message.toUser.length > 0)
                    {

                        if (this._session.getUserFullName().toString() != message.userName)
                            {
                              that.notify_itemsChanged.emit(++this.notificationQty);
                            }
                            else
                            {
                              that.notify_itemsChanged.emit(0);
                            }
                           that.realTime_MessageToUser.emit(message);
                    }
                    else
                    {
                      that.realTime_MessageReceived.emit(message);
                    }

                });

                that.hubConnection.on('getUserList', (connections) => {
                  this.connectedList = [];
                  let cnx = connections as ConnectedUsers[];

                  connections.forEach((cxn) => {
                    let tempUser = new ConnectedUsersDto();

                    tempUser.userId = cxn.userId;
                    tempUser.name = cxn.name;
                    tempUser.connectionId = cxn.connectionId;
                    tempUser.online = true;

                    this._connectedUsers.getByUserId(tempUser.userId).subscribe((response) => {

                      if (response.userId > 0)
                      {
                        tempUser.id = response.id;
                        this._connectedUsers.update(tempUser).subscribe(() => {

                        });
                      }
                      else
                      {
                        this._connectedUsers.create(tempUser).subscribe(() => {

                        });
                      }
                    })
                  })
                 
                  this._chatUsersService.getAll().subscribe((response)=> {
                      response.forEach((user) => {                        
                        let toAdd = new ConnectedUsers();
                        toAdd.userId = user.userId;
                        toAdd.name = user.name;
                        toAdd.connectionId = user.connectionId.toString();
                        toAdd.online = true;

                        this.connectedList.push(toAdd);
                      });
                      
                    });
                  that.realTime_UsersList.emit(true);
                  
                });

                // register close
                that.hubConnection.onclose(() => {
                    // keep connection alive
                    that.hubConnection.start();

                 /* this._connectedUsers.getByUserId(this.userId).subscribe((response)=>{
                    let tempUser = new ConnectedUsersDto();

                    tempUser.id = response.id;
                    tempUser.name = response.name;
                    tempUser.connectionId = response.connectionId;
                    tempUser.userId = response.userId;
                    tempUser.online = false;


                  /*  this._connectedUsers.update(tempUser).subscribe(() => {

                      that.connected = false;
                      that.realTime_Connected.emit(that.connected);
                      abp.log.debug('Connection closed!');
                      that.realTime_UsersList.emit(true);
                    });

                   // that.realTime_UsersList.emit(true);
                  });*/
              });

            }).then((connection) => {
                abp.log.debug('Connected to appHub server!');
                abp.event.trigger('appHub.connected');
            });
        });
    }
}

hub_disconnect(): void {
    if (this.hubConnection && this.connected) {
      this.hubConnection.stop();
    }
}

hub_sendMessage(messageData: MessageData) {

    if (this.hubConnection && this.connected) {

        this.hubConnection.invoke(this.SEND_MESSAGE, messageData).catch(err => abp.log.error(err));

    }
}

  hub_joinToGroup (group: string, userName: string) {
    if (this.hubConnection && this.connected) {
      this.hubConnection.invoke(this.JOIN_GROUP, group, userName).catch(err => abp.log.error(err));
    }
  }

  resetMessageCounter(){
    this.notificationQty = 0;
    this.notify_itemsChanged.emit( this.notificationQty);
  }


}

interface MessageData {
  message: string;
  groupName?: string;
  toUser: string;
  toUserName?: string;
  userName: string;
  dateTime: Date;
  userId?: string;
}

window.onbeforeunload = function(event) { return 'test'; }
