import {Component, EventEmitter, ViewChild, Injector, Input, OnInit, Output, ElementRef} from '@angular/core';
import {FormControl, FormGroup} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {UserDocumentServiceProxy, UserDocumentDto, FileParameter, SubscriptionServiceProxy, ConfigurationServiceProxy} from "../../../../../shared/service-proxies/service-proxies";
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { ActionType, ItemProofOfIncomeAction } from './item-proof-of-income/item-proof-of-income.component';

@Component({
    selector: 'app-proof-of-income',
    templateUrl: './proof-of-income.component.html',
    styleUrls: ['./proof-of-income.component.less']
})
export class ProofOfIncomeComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    @ViewChild('myInput')
    myInputVariable: ElementRef;

    isFirstTime = true;
    proofOfIncomeList: UserDocumentDto[] = [];
    proofOfIncomeFileList: FileParameter[] = [];
    proofOfIncomeSelected: number = undefined;
    proofOfIncomeOnInitList: UserDocumentDto[] = [];

    form: FormGroup;
    proofOfIncomeForm: FormGroup;

    docFile : FileParameter = {data:'', fileName: ''};
    fileSelected: boolean;
    fileValue: string = '';

    haveActiveOneTimeSubscription = false;

    lastNumberDocumentDescription: number = 0;
  
    constructor(
        injector: Injector,
        private readonly incomeService: UserDocumentServiceProxy,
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
            .getAllProofOfIncome()
            .toPromise();

        this.proofOfIncomeList = [...existingData];
        this.proofOfIncomeOnInitList = [...existingData];
        this.proofOfIncomeFileList = new Array(this.proofOfIncomeList.length).fill(undefined);

        this.getLastNumberDocumentDescription();
        
        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }
        
        this.initProofOfIncomeForm()
    }

    initProofOfIncomeForm(data?: UserDocumentDto) {
        this.proofOfIncomeForm = new FormGroup({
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

    private async doSaveAndExit() {
        console.log('Save and Exit');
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

    private async save(){
        try {
            console.log("Trace", this.proofOfIncomeFileList)
            let elementsToDelete = this.proofOfIncomeOnInitList.filter(element => 
                !this.proofOfIncomeList.some(item => item.id === element.id)
            );

            if (elementsToDelete.length > 0) {
                for (let index = 0; index < elementsToDelete.length; index++) {
                    let item = elementsToDelete[index];
                    console.log("Delete", item);
                    let _ = await this.incomeService.deleteProofOfIncomeById(item.id).toPromise();
                }
            }
           
            for (let index = 0; index < this.proofOfIncomeList.length; index++) {
                let item = this.proofOfIncomeList[index];
                if (item.id == -1) {
                    console.log("Create", item);
                    console.log(this.proofOfIncomeFileList);
                    const fileToUpload = this.proofOfIncomeFileList[index] ?? undefined;
                    console.log(fileToUpload);
                    let _ = await this.incomeService.createProofOfIncome(item.description, fileToUpload).toPromise();
                } else {
                    console.log("Edit", item);
                    const fileToUpload = this.proofOfIncomeFileList[index] ?? undefined;
                    if (fileToUpload == undefined || fileToUpload == null) {
                        let _ = await this.incomeService.updateProofOfIncomeWithoutFile(item.description, item.id).toPromise();
                    } else {
                        let _ = await this.incomeService.updateProofOfIncome(item.description, item.id, fileToUpload).toPromise();
                    }
                    elementsToDelete = elementsToDelete.filter(elemento => elemento.id !== item.id);
                }
            }
            abp.notify.success(this.l('SavedSuccessfully'));
            return true;
        } catch (error) {
            console.log(error);
            return false;
        }
    }

    private async uploadDoc(description: string, document: FileParameter) {
        let result = await this.incomeService.createProofOfIncome(description, document).toPromise();
        abp.notify.success(this.l('SavedSuccessfully'));
    }

    captureProofOfIncomeItemAction(itemAction: ItemProofOfIncomeAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.proofOfIncomeSelected = this.proofOfIncomeList.indexOf(itemAction.data);
                this.initProofOfIncomeForm(itemAction.data);
                // itemAction.data.married ? this.initYesFrom(itemAction.data) : this.initNoForm(itemAction.data);
                break;
            case ActionType.delete:
                var index = this.proofOfIncomeList.indexOf(itemAction.data);
                this.proofOfIncomeList.splice(index, 1);
                this.proofOfIncomeFileList.splice(index, 1);
                this.proofOfIncomeSelected = undefined;
                this.getLastNumberDocumentDescription();
                break;
        }
    }

    getLastNumberDocumentDescription() {
        let maxX = 0;
        this.proofOfIncomeList.forEach(item => {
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

    addProofOfIncome() {
        if (this.proofOfIncomeForm.value.description == "") {
            this.proofOfIncomeForm.value.description = "Document " + (this.lastNumberDocumentDescription);
            this.lastNumberDocumentDescription += 1;
        }

        if (this.proofOfIncomeSelected == undefined || this.proofOfIncomeSelected == -1) {
            // Add
            if (this.proofOfIncomeForm.valid && this.fileSelected) {
                const newProofOfIncome = new UserDocumentDto({
                    document: ("temp" as string),
                    description: (this.proofOfIncomeForm.value.description as string),
                    filename: "",
                    userId: -1,
                    id: -1
                });
                this.proofOfIncomeList.push(newProofOfIncome);
                const newproofOfIncomeFileList = Object.create(this.docFile);
                this.proofOfIncomeFileList.push(newproofOfIncomeFileList);
                this.fileValue = "";
                this.docFile = {data:'', fileName: ''};
                this.fileSelected = false;
                this.initProofOfIncomeForm();
                this.proofOfIncomeSelected = undefined;
                this.myInputVariable.nativeElement.value = "";
                abp.message.success('Document successfully added!', 'Information', null);
            }
        }
        else {
            // Update
            let selectedElement = this.proofOfIncomeList[this.proofOfIncomeSelected];
            if (this.proofOfIncomeForm.valid && this.fileSelected) {
                selectedElement.document = ("temp" as string);
                selectedElement.filename = "";
                const newproofOfIncomeFileList = Object.create(this.docFile);
                this.proofOfIncomeFileList[this.proofOfIncomeSelected] = newproofOfIncomeFileList;
            } 
            selectedElement.description = (this.proofOfIncomeForm.value.description as string);
            this.proofOfIncomeList[this.proofOfIncomeSelected] = selectedElement;
            this.fileValue = "";
            this.docFile = {data:'', fileName: ''};
            this.fileSelected = false;
            this.initProofOfIncomeForm();
            this.proofOfIncomeSelected = undefined;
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
          this.proofOfIncomeForm.value.document = this.docFile.fileName;
        }
        else
        {      
          abp.message.error('Only Documents are allowed!', 'Document type', null);
          this.fileValue = null;
        } 
    }    

}
