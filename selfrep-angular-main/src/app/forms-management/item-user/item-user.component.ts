import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {UserDto} from "../../../shared/service-proxies/service-proxies";
import {userInfo} from "os";

@Component({
    selector: 'app-item-user',
    templateUrl: './item-user.component.html',
    styleUrls: ['./item-user.component.less']
})
export class ItemUserComponent implements OnInit {

    @Input() data: UserDto;
    @Output() action = new EventEmitter<UserDto>();

    constructor() {
    }

    ngOnInit(): void {
    }

    select() {
        this.action.emit(this.data);
    }
}
