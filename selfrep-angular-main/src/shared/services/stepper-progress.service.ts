import { Injectable } from '@angular/core';
import { AppSessionService } from '@shared/session/app-session.service'; // Asegurate de tener este servicio

@Injectable({
  providedIn: 'root',
})
export class StepperProgressService {
  private readonly STEP_INDEX_KEY_PREFIX = 'stepIndex_';
  private readonly COMPLETED_STEPS_KEY_PREFIX = 'completedSteps_';

  constructor(private appSession: AppSessionService) {}

  private getUserScopedKey(prefix: string, formKey: string): string {
    const userId = this.appSession?.user?.id ?? 'unknown';
    return `${prefix}${formKey}_user_${userId}`;
  }

  saveStepIndex(formKey: string, index: number): void {
    const key = this.getUserScopedKey(this.STEP_INDEX_KEY_PREFIX, formKey);
    localStorage.setItem(key, index.toString());
  }

  getSavedStepIndex(formKey: string): number {
    const key = this.getUserScopedKey(this.STEP_INDEX_KEY_PREFIX, formKey);
    const saved = localStorage.getItem(key);
    return saved !== null ? parseInt(saved, 10) : 0;
  }

  saveCompletedSteps(formKey: string, steps: boolean[]): void {
    const key = this.getUserScopedKey(this.COMPLETED_STEPS_KEY_PREFIX, formKey);
    localStorage.setItem(key, JSON.stringify(steps));
  }

  getCompletedSteps(formKey: string): boolean[] {
    const key = this.getUserScopedKey(this.COMPLETED_STEPS_KEY_PREFIX, formKey);
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : Array(8).fill(false); // Ajustá según el número real de steps
  }

  clearProgress(formKey: string): void {
    localStorage.removeItem(this.getUserScopedKey(this.STEP_INDEX_KEY_PREFIX, formKey));
    localStorage.removeItem(this.getUserScopedKey(this.COMPLETED_STEPS_KEY_PREFIX, formKey));
  }
}
