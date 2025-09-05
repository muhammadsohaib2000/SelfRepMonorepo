import { Injectable } from '@angular/core';
import {MatSidenav} from '@angular/material/sidenav';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SidebarService {
    private sidenav: MatSidenav;
    private isAlberta = new BehaviorSubject<boolean>(false);
    currentAlbertaState = this.isAlberta.asObservable();

    public setSidenav(sidenav: MatSidenav): void {
        this.sidenav = sidenav;
    }

    public open() {
        return this.sidenav.open();
    }

    public close() {
        return this.sidenav.close();
    }

    public toggle() {
        return this.sidenav.toggle();
    }

    changeAlbertaState(data: boolean) {
        this.isAlberta.next(data);
    }
}
