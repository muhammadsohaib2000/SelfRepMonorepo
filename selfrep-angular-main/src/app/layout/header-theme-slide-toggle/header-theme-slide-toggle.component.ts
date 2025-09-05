import { Component, HostBinding, Injector, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormControl } from '@angular/forms';
import { AppComponentBase } from '@shared/app-component-base';
import { ChangeMaterialThemeInput, ConfigurationServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header-theme-slide-toggle',
  templateUrl: './header-theme-slide-toggle.component.html',
  styleUrls: ['./header-theme-slide-toggle.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class HeaderThemeSlideToggleComponent extends AppComponentBase implements OnInit, OnDestroy {
  subscriptions: Subscription[] = [];

  toggleControl = new FormControl(false);
  @HostBinding('class') className = '';

  constructor(
    injector: Injector, 
    private _configurationService: ConfigurationServiceProxy
    ) {
    super(injector);
   }

  ngOnInit() {
    this.className = this.setting.get('App.MaterialTheme');
    if(this.className != ''){
      this.toggleControl.setValue(this.className==='theme-alternate');
    }    
    let subscription1 = this.toggleControl.valueChanges.subscribe(val => {
      this.className = val ? 'theme-alternate' : '';
      let input: ChangeMaterialThemeInput = new ChangeMaterialThemeInput({
        classname: this.className
      });
      let subscription2 = this._configurationService.changeMaterialTheme(input).subscribe(() => {
          window.location.reload();
      });   
      this.subscriptions.push(subscription2);   
    });
    this.subscriptions.push(subscription1);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

}
