import { Component, OnInit } from '@angular/core'
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-initial-wizard',
  templateUrl: './initial-wizard.component.html',
  styleUrls: ['./initial-wizard.component.scss']
})
export class InitialWizardComponent implements OnInit {

  firstFormGroup: FormGroup;
  secondFormGroup: FormGroup;

  ServiceOptionControl: FormControl;

  CourtAppList: 
    { name: string; selected: boolean; option:string;}[] = 
    [
      { name: 'ChildSupport', selected: true, option: 'none'}, 
      { name: 'CustodyAccess', selected: false, option: 'none' }, 
      { name: 'PropertyIssues', selected: false, option: 'married' }, 
      { name: 'SpousalSupport', selected: false, option: 'none' }
    ];
  
  ServiceOption: string = "Court";
  CountrySelection: string = "Canada";
  ChildrenSelection: string = "No";
  ApplicationOption: string = "ChildSupport";

  courtOption: boolean = true;
  divorceOption: boolean = false;   

  ChildrenOption: boolean = false;  
  
  constructor(private _formBuilder: FormBuilder) { }

  ngOnInit(): void { 
  }

  SetChildrenOption()
  {
    this.ChildrenOption = !this.ChildrenOption;     
  }

  SetService()
  {
    switch (this.ServiceOption) {
      case "Court":
        this.courtOption = true;
        this.divorceOption = false;
        break;
      
      case "Divorce":
        this.courtOption = false;
        this.divorceOption = true;
        break;      
      default:
        break;
    }  
  }  

  SetCourtApplication(courtItems){
    this.ApplicationOption = courtItems.selectedOptions.selected.map(item => item.value);    
  }

}
