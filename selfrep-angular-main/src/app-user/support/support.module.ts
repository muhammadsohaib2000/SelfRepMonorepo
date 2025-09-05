import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SupportComponent } from './support.component';
import { FaqComponent } from './faq/faq.component';
import { LiveChatComponent } from './live-chat/live-chat.component';
import { ContactComponent } from './contact/contact.component';



@NgModule({
  declarations: [
    SupportComponent,
    FaqComponent,
    LiveChatComponent,
    ContactComponent
  ],
  imports: [
    CommonModule
  ]
})
export class SupportModule { }
