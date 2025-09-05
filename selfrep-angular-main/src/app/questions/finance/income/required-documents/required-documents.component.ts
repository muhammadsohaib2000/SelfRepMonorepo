import {Component, ElementRef, EventEmitter, Injector, Input, OnInit, Output, ViewChild} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {Dayjs} from "@node_modules/dayjs";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {IncomeInformationAddModel, EmploymentStatus, IncomeInformationDto, UserDocumentServiceProxy, UserDocumentDto, EmploymentInformationServiceProxy, EmpInfoType, FileParameter, SubscriptionServiceProxy, ConfigurationServiceProxy} from "../../../../../shared/service-proxies/service-proxies";
import {AppConsts, ProvinceOrState} from "../../../../../shared/AppConsts";
import {MatSelectChange} from "@angular/material/select";
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { forEach, List } from 'lodash';
import { ActionType, ItemRequiredDocumentsAction, ItemRequiredDocumentsComponent } from './item-required-documents/item-required-documents.component';

@Component({
    selector: 'app-required-documents',
    templateUrl: './required-documents.component.html',
    styleUrls: ['./required-documents.component.less']
})
export class RequiredDocumentsComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    @ViewChild('myInput')
    myInputVariable: ElementRef;

    isFirstTime = true;
    requiredDocumentsList: UserDocumentDto[] = [];
    requiredDocumentsFileList: FileParameter[] = [];
    requiredDocumentsSelected: number = undefined;
    requiredDocumentsOnInitList: UserDocumentDto[] = [];

    form: FormGroup;
    requiredDocumentsForm: FormGroup;

    docFile : FileParameter = {data:'', fileName: ''};
    fileSelected: boolean;
    fileValue: string = '';

    haveActiveOneTimeSubscription = false;

    lastNumberDocumentDescription: number = 0;

    constructor(
        injector: Injector,
        private readonly incomeService: UserDocumentServiceProxy,
        private _subscriptionService: SubscriptionServiceProxy,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private readonly configurationService: ConfigurationServiceProxy
    ) {
        super(injector);
    }

    get todayDate() {
        return new Date()
    }

    async ngOnInit() {
        // check onetime subscription
        this.haveActiveOneTimeSubscription = await this.subscriptionServiceProxy
        .haveActiveOneTimeSubscription()
        .toPromise();

        const isFormCompleted = await this.configurationService.getIsFormsCompleted().toPromise();

        // check if previous data exists
        let existingData = await this.incomeService
            .getAllRequiredDocuments()
            .toPromise();

            this.requiredDocumentsList = [...existingData];
            this.requiredDocumentsOnInitList = [...existingData];
            this.requiredDocumentsFileList = new Array(this.requiredDocumentsList.length).fill(undefined);
    
            this.getLastNumberDocumentDescription();

        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }

        this.initRequiredDocumentsForm()
    }

    initRequiredDocumentsForm(data?: UserDocumentDto) {
        this.requiredDocumentsForm = new FormGroup({
            description: new FormControl<string>({
                value: data ? data.description : "",
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            document: new FormControl<string>({
                value: data ? data.document : "",
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
        });
    }

    async captureAction(actionType: FooterActionType) {
        switch (actionType) {
            case FooterActionType.SaveAndExit: {
                await this.doSaveAndExit();
                break;
            }
            case FooterActionType.Next: {
                await this.doNext();
                break;
            }
            case FooterActionType.Previous:
            {
                this.action.emit(StepAction.Previous);
            }
        }
    }

    private redirectSubscription(): void {
        console.log("Redirect");
        this._subscriptionService
            .getLastUserSubscription()
            .subscribe( (response) => {
                if (response.type == "Unsubscribed") {
                    window.location.href = AppConsts.appBaseUrl + "/app/payment-subscription";
                } else {
                    this.ngOnInit();
                }
            });
    }

    private async doSaveAndExit() {
        if (this.isFirstTime) {
            const result = await this.save();
            if (result) {
                this.redirectSubscription();
            } else return;
        } else {
            this.redirectSubscription();
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async doNext() {
        console.log('Next');
        if (this.isFirstTime) {
            const result = await this.save();
            console.log('result>>');
            console.log(result);
            if (result) {
                this.ngOnInit()
            } else return;
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async save() {
        try {
            let elementsToDelete = this.requiredDocumentsOnInitList.filter(element => 
                !this.requiredDocumentsList.some(item => item.id === element.id)
            );

            if (elementsToDelete.length > 0) {
                for (let index = 0; index < elementsToDelete.length; index++) {
                    let item = elementsToDelete[index];
                    console.log("Delete", item);
                    let _ = await this.incomeService.deleteProofOfIncomeById(item.id).toPromise();
                }
            }
           
            for (let index = 0; index < this.requiredDocumentsList.length; index++) {
                let item = this.requiredDocumentsList[index];
                if (item.id == -1) {
                    console.log("Create", item);
                    console.log(this.requiredDocumentsFileList);
                    const fileToUpload = this.requiredDocumentsFileList[index] ?? undefined;
                    console.log(fileToUpload);
                    let _ = await this.incomeService.createRequiredDocuments(item.description, fileToUpload).toPromise();
                } else {
                    console.log("Edit", item);
                    const fileToUpload = this.requiredDocumentsFileList[index] ?? undefined;
                    if (fileToUpload == undefined || fileToUpload == null) {
                        let _ = await this.incomeService.updateRequiredDocumentsWithoutFile(item.description, item.id).toPromise();
                    } else {
                        let _ = await this.incomeService.updateRequiredDocuments(item.description, item.id, fileToUpload).toPromise();
                    }
                    elementsToDelete = elementsToDelete.filter(elemento => elemento.id !== item.id);
                }
            }
            abp.notify.success(this.l('SavedSuccessfully'));
            return true;
        } catch (error) {
            return false;
        }
    }

    private async uploadDoc(description: string, document: FileParameter) {
        let result = await this.incomeService.createRequiredDocuments(description, document).toPromise();
        abp.notify.success(this.l('SavedSuccessfully'));
    }

    captureRequiredDocumentsItemAction(itemAction: ItemRequiredDocumentsAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.requiredDocumentsSelected = this.requiredDocumentsList.indexOf(itemAction.data);
                this.initRequiredDocumentsForm(itemAction.data);
                // itemAction.data.married ? this.initYesFrom(itemAction.data) : this.initNoForm(itemAction.data);
                break;
            case ActionType.delete:
                var index = this.requiredDocumentsList.indexOf(itemAction.data);
                this.requiredDocumentsList.splice(index, 1);
                this.requiredDocumentsFileList.splice(index, 1);
                this.requiredDocumentsSelected = undefined;
                this.getLastNumberDocumentDescription();
                break;
        }
    }

    getLastNumberDocumentDescription() {
        let maxX = 0;
        this.requiredDocumentsList.forEach(item => {
            const match = item.description.match(/Document (\d+)/);
            if (match) {
            const currentX = parseInt(match[1], 10);
            if (currentX > maxX) {
                maxX = currentX;
            }
            }
        });
        this.lastNumberDocumentDescription = (maxX + 1);
    }


    addRequiredDocuments() {
        if (this.requiredDocumentsForm.value.description == "") {
            this.requiredDocumentsForm.value.description = "Document " + (this.lastNumberDocumentDescription);
            this.lastNumberDocumentDescription += 1;
        }

        if (this.requiredDocumentsSelected == undefined || this.requiredDocumentsSelected == -1) {
            // Add
            if (this.requiredDocumentsForm.valid && this.fileSelected) {
                const newProofOfIncome = new UserDocumentDto({
                    document: ("temp" as string),
                    description: (this.requiredDocumentsForm.value.description as string),
                    filename: "",
                    userId: -1,
                    id: -1
                });
                this.requiredDocumentsList.push(newProofOfIncome);
                const newproofOfIncomeFileList = Object.create(this.docFile);
                this.requiredDocumentsFileList.push(newproofOfIncomeFileList);
                this.fileValue = "";
                this.docFile = {data:'', fileName: ''};
                this.fileSelected = false;
                this.initRequiredDocumentsForm();
                this.requiredDocumentsSelected = undefined;
                this.myInputVariable.nativeElement.value = "";
                abp.message.success('Document successfully added!', 'Information', null);
            }
        }
        else {
            // Update
            let selectedElement = this.requiredDocumentsList[this.requiredDocumentsSelected];
            if (this.requiredDocumentsForm.valid && this.fileSelected) {
                selectedElement.document = ("temp" as string);
                selectedElement.filename = "";
                const newproofOfIncomeFileList = Object.create(this.docFile);
                this.requiredDocumentsFileList[this.requiredDocumentsSelected] = newproofOfIncomeFileList;
            } 
            selectedElement.description = (this.requiredDocumentsForm.value.description as string);
            this.requiredDocumentsList[this.requiredDocumentsSelected] = selectedElement;
            this.fileValue = "";
            this.docFile = {data:'', fileName: ''};
            this.fileSelected = false;
            this.initRequiredDocumentsForm();
            this.requiredDocumentsSelected = undefined;
            this.myInputVariable.nativeElement.value = "";
            abp.message.success('Document successfully updated!', 'Information', null);
        }
    }

    selectFile(event: any): void {
        let fileString = event.target.files[0].name;

        if (fileString.substring(fileString.length - 4).toLowerCase() == 'docx'
        || fileString.substring(fileString.length - 4).toLowerCase() == '.doc'
        || fileString.substring(fileString.length - 4).toLowerCase() == '.jpg'
        || fileString.substring(fileString.length - 4).toLowerCase() == '.jpeg'
        || fileString.substring(fileString.length - 4).toLowerCase() == '.png'
        || fileString.substring(fileString.length - 4).toLowerCase() == '.pdf')
        {
          this.docFile.fileName = event.target.files[0].name;
          this.docFile.data = event.target.files[0];
          this.fileSelected = true;
          this.requiredDocumentsForm.value.document = this.docFile.fileName;
        }
        else
        {
          abp.message.error('Only Documents are allowed!', 'Document type', null);
          this.fileValue = null;
        }
    }

}
