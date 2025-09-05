import { Location } from '@angular/common';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
//
// angular ref: https://angular.io/api/common/http/HttpInterceptor
//
@Injectable()
export class ParamInterceptor implements HttpInterceptor {
    paramTenantId: string = 'pTenantId'; // IMPORTANT: name should match with backend href link.
    headerTenantId: string = 'Abp.TenantId'
    sTenantId: string;
    constructor(private _location: Location) { }
    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        let url = this._location.path();
        if (url.includes(this.paramTenantId)) {
            const searchParms = new URLSearchParams(url.split('?')[1]);
            this.sTenantId = searchParms.get(this.paramTenantId);
            if (this.sTenantId.trim().length > 0) {
                abp.multiTenancy.setTenantIdCookie(parseInt(this.sTenantId));
                const clone = req.clone({
                    headers: req.headers.set(this.headerTenantId, this.sTenantId)
                });
                return next.handle(clone);
            }
        }
        return next.handle(req);
    }
}
