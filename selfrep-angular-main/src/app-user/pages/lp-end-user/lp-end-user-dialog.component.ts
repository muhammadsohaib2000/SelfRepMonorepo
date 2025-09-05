import { Component, Injector } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { AppComponentBase } from '@shared/app-component-base';

@Component({  
  templateUrl: './lp-end-user-dialog.component.html',
  styleUrls: ['./lp-end-user-dialog.component.less']
})
export class LpEndUserDialogComponent extends AppComponentBase {  

  constructor(
    injector: Injector, 
    private _dialogRef: MatDialogRef<LpEndUserDialogComponent>,) { 
    super(injector);
  }  

  close(result: any): void {
    this._dialogRef.close(result);
}

}
