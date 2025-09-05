import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SupportVideoComponent } from './support-video.component';

describe('SupportVideoComponent', () => {
    let component: SupportVideoComponent;
    let fixture: ComponentFixture<SupportVideoComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [SupportVideoComponent]
        })
            .compileComponents();

        fixture = TestBed.createComponent(SupportVideoComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
