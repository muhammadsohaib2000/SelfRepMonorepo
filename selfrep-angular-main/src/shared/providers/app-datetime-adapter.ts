import { Inject, Injectable, InjectionToken, Optional } from '@angular/core'
import { MAT_DATE_LOCALE } from '@angular/material/core';
import * as dayjs from '@node_modules/dayjs';
import { Dayjs } from '@node_modules/dayjs';
import * as arraySupport from '@node_modules/dayjs/plugin/arraySupport';
import * as customParseFormat from '@node_modules/dayjs/plugin/customParseFormat';
import * as localeData from '@node_modules/dayjs/plugin/localeData';
import * as LocalizedFormat from '@node_modules/dayjs/plugin/localizedFormat';
import * as utc from '@node_modules/dayjs/plugin/utc';
import { NgxMatDateAdapter, NgxMatDateFormats } from '@node_modules/@angular-material-components/datetime-picker';
/** Adapts Day.js Dates for use with Angular Material. */
@Injectable()
export class NgxMatDayJsAdapter extends NgxMatDateAdapter<Dayjs> {
    private _localeData: {
        firstDayOfWeek: number,
        longMonths: string[],
        shortMonths: string[],
        dates: string[],
        longDaysOfWeek: string[],
        shortDaysOfWeek: string[],
        narrowDaysOfWeek: string[]
    };
    constructor(@Optional() @Inject(MAT_DATE_LOCALE) dateLocale: string,
        @Optional() @Inject(NGX_MAT_DAYJS_DATE_ADAPTER_OPTIONS)
        private _options?: NgxMatDayJsDateAdapterOptions) {
        super();
        this.initializeParser(dateLocale);
    }
    setLocale(locale: string) {
        super.setLocale(locale);
        const dayJsLocaleData = this.dayJs().localeData();
        this._localeData = {
            firstDayOfWeek: dayJsLocaleData.firstDayOfWeek(),
            longMonths: dayJsLocaleData.months(),
            shortMonths: dayJsLocaleData.monthsShort(),
            dates: range(31, (i) => this.createDate(2017, 0, i + 1).format('D')),
            longDaysOfWeek: dayJsLocaleData.weekdays(),
            shortDaysOfWeek: dayJsLocaleData.weekdaysShort(),
            narrowDaysOfWeek: dayJsLocaleData.weekdaysMin(),
        };
    }
    getYear(date: Dayjs): number {
        return this.clone(date).year();
    }
    getMonth(date: Dayjs): number {
        return this.clone(date).month();
    }
    getDate(date: Dayjs): number {
        return this.clone(date).date();
    }
    getDayOfWeek(date: Dayjs): number {
        return this.clone(date).day();
    }
    getMonthNames(style: 'long' | 'short' | 'narrow'): string[] {
        return style == 'long' ? this._localeData.longMonths : this._localeData.shortMonths;
    }
    getDateNames(): string[] {
        return this._localeData.dates;
    }
    getDayOfWeekNames(style: 'long' | 'short' | 'narrow'): string[] {
        if (style == 'long') {
            return this._localeData.longDaysOfWeek;
        }
        if (style == 'short') {
            return this._localeData.shortDaysOfWeek;
        }
        return this._localeData.narrowDaysOfWeek;
    }
    getYearName(date: Dayjs): string {
        return this.clone(date).format('YYYY');
    }
    getFirstDayOfWeek(): number {
        return this._localeData.firstDayOfWeek;
    }
    getNumDaysInMonth(date: Dayjs): number {
        return this.clone(date).daysInMonth();
    }
    clone(date: Dayjs): Dayjs {
        return date.clone().locale(this.locale);
    }
    createDate(year: number, month: number, date: number): Dayjs {
        if (month < 0 || month > 11) {
            throw Error(`Invalid month index "${month}". Month index has to be between 0 and 11.`);
        }
        if (date < 1) {
            throw Error(`Invalid date "${date}". Date has to be greater than 0.`);
        }
        const result = this.dayJs().set('year', year).set('month', month).set('date', date).locale(this.locale);
        if (!result.isValid()) {
            throw Error(`Invalid date "${date}" for month with index "${month}".`);
        }
        return result;
    }
    today(): Dayjs {
        return this.dayJs().locale(this.locale);
    }
    parse(value: any, parseFormat: string | string[]): Dayjs | null {
        if (value && typeof value == 'string') {
            return this.dayJs(value, parseFormat, this.locale);
        }
        return value ? this.dayJs(value).locale(this.locale) : null;
    }
    format(date: Dayjs, displayFormat: string): string {
        //date = this.clone(date);
        if (!this.isValid(date)) {
            throw Error('DayJsDateAdapter: Cannot format invalid date.');
        }
        return date.format(displayFormat);
    }
    addCalendarYears(date: Dayjs, years: number): Dayjs {
        return this.clone(date).add(years, 'year');
    }
    addCalendarMonths(date: Dayjs, months: number): Dayjs {
        return this.clone(date).add(months, 'month');
    }
    addCalendarDays(date: Dayjs, days: number): Dayjs {
        return this.clone(date).add(days, 'day');
    }
    toIso8601(date: Dayjs): string {
        return this.clone(date).format();
    }
    /**
     * Returns the given value if given a valid DayJs or null. Deserializes valid ISO 8601 strings
     * (https://www.ietf.org/rfc/rfc3339.txt) and valid Date objects into valid DayJs and empty
     * string into null. Returns an invalid date for all other values.
     */
    deserialize(value: any): Dayjs | null {
        let date;
        if (value instanceof Date) {
            date = this.dayJs(value).locale(this.locale);
        } else if (this.isDateInstance(value)) {
            // NOTE: assumes that cloning also sets the correct locale.
            return this.clone(value);
        }
        if (typeof value === 'string') {
            if (!value) {
                return null;
            }
            date = this.dayJs(value).locale(this.locale).toISOString();
        }
        if (date && this.isValid(date)) {
            return this.dayJs(date).locale(this.locale); // NOTE: Is this necessary since Dayjs is immutable and Moment was not?
        }
        return super.deserialize(value);
    }
    isDateInstance(obj: any): boolean {
        return dayjs.isDayjs(obj);
    }
    isValid(date: Dayjs): boolean {
        return this.clone(date).isValid();
    }
    invalid(): Dayjs {
        return dayjs(null)
    }
    getHour(date: dayjs.Dayjs): number {
        return date.hour();
    }
    getMinute(date: dayjs.Dayjs): number {
        return date.minute();
    }
    getSecond(date: dayjs.Dayjs): number {
        return date.second();
    }
    setHour(date: dayjs.Dayjs, value: number): dayjs.Dayjs {
        return date.hour(value);
    }
    setMinute(date: dayjs.Dayjs, value: number): dayjs.Dayjs {
        return date.minute(value)
    }
    setSecond(date: dayjs.Dayjs, value: number): dayjs.Dayjs {
        return date.second(value);
    }
    private dayJs(input?: any, format?: string | string[], locale?: string): Dayjs {
        if (!this.shouldUseUtc) {
            return dayjs(input, format, locale);
        }
        return dayjs(input, format, locale).utc();
    }
    private get shouldUseUtc(): boolean {
        const { useUtc }: NgxMatDayJsDateAdapterOptions = this._options || {};
        return !!useUtc;
    }
    private initializeParser(dateLocale: string) {
        if (this.shouldUseUtc) {
            dayjs.extend(utc);
        }
        dayjs.extend(LocalizedFormat);
        dayjs.extend(customParseFormat);
        dayjs.extend(localeData);
        dayjs.extend(arraySupport);
        this.setLocale(dateLocale);
    }
}
//
// Format for DateTime Picker
//
const DEFAULT_DATE_INPUT = 'YYYY-MM-DD LT';
export const NGX_MAT_DAYJS_FORMATS: NgxMatDateFormats = {
    parse: {
        dateInput: DEFAULT_DATE_INPUT,
    },
    display: {
        dateInput: DEFAULT_DATE_INPUT,
        monthYearLabel: 'MMM YYYY',
        dateA11yLabel: 'LL',
        monthYearA11yLabel: 'MMMM YYYY',
    },
};
//
// DayJs DateTime Picker Adapter.
//
/** Configurable options for {@see MomentDateAdapter}. */
export interface NgxMatDayJsDateAdapterOptions {
    /**
     * When enabled, the dates have to match the format exactly.
     * See https://momentjs.com/guides/#/parsing/strict-mode/.
     */
    strict?: boolean;
    /**
     * Turns the use of utc dates on or off.
     * Changing this will change how Angular Material components like DatePicker output dates.
     * {@default false}
     */
    useUtc?: boolean;
}
/** InjectionToken for date adapter to configure options. */
export const NGX_MAT_DAYJS_DATE_ADAPTER_OPTIONS = new InjectionToken<NgxMatDayJsDateAdapterOptions>(
    'NGX_MAT_DAYJS_DATE_ADAPTER_OPTIONS', {
    providedIn: 'root',
    factory: NGX_MAT_DAYJS_DATE_ADAPTER_OPTIONS_FACTORY
});
/** @docs-private */
export function NGX_MAT_DAYJS_DATE_ADAPTER_OPTIONS_FACTORY(): NgxMatDayJsDateAdapterOptions {
    return {
        useUtc: false
    };
}
/** Creates an array and fills it with values. */
function range<T>(length: number, valueFunction: (index: number) => T): T[] {
    const valuesArray = Array(length);
    for (let i = 0; i < length; i++) {
        valuesArray[i] = valueFunction(i);
    }
    return valuesArray;
}
