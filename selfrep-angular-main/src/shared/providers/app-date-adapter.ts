import { Inject, InjectionToken, Optional } from '@angular/core';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import * as dayjs from '@node_modules/dayjs';
import { Dayjs } from '@node_modules/dayjs';
import * as customParseFormat from '@node_modules/dayjs/plugin/customParseFormat';
import * as localeData from '@node_modules/dayjs/plugin/localeData';
import * as LocalizedFormat from '@node_modules/dayjs/plugin/localizedFormat';
import * as utc from '@node_modules/dayjs/plugin/utc';

// The Government of Canada specifies the ISO 8601 format for all - numeric dates(YYYY - MM - DD; for example, 2021 - 08 - 17).
// Wikipedia - Date and time notation in Canada.
const DEFAULT_DATE_INPUT = 'YYYY-MM-DD';
export const APP_DATE_FORMATS = {
    parse: {
        dateInput: DEFAULT_DATE_INPUT,
    },
    display: {
        dateInput: DEFAULT_DATE_INPUT,
        monthYearLabel: 'MMM YYYY',
        dateA11yLabel: 'LL',
        monthYearA11yLabel: 'MMMM YYYY',
    }
}

export interface DayJsDateAdapterOptions {
    /**
     * Turns the use of utc dates on or off.
     * Changing this will change how Angular Material components like DatePicker output dates.
     * {@default false}
     */
    useUtc?: boolean;
}

/** InjectionToken for dayjs.Dayjs date adapter to configure options. */
export const MAT_DAYJS_DATE_ADAPTER_OPTIONS = new InjectionToken<DayJsDateAdapterOptions>(
    'MAT_DAYJS_DATE_ADAPTER_OPTIONS', {
    providedIn: 'root',
    factory: MAT_DAYJS_DATE_ADAPTER_OPTIONS_FACTORY
});
export function MAT_DAYJS_DATE_ADAPTER_OPTIONS_FACTORY(): DayJsDateAdapterOptions {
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

/**
 *  Adapts dayjs.Dayjs Dates for use with Angular Material.
 *  ref: https://github.com/tabuckner/material-dayjs-adapter/tree/master/projects/material-dayjs-adapter
 */
export class DayjsDateAdapter extends DateAdapter<dayjs.Dayjs> {
    private localeData: {
        firstDayOfWeek: number,
        longMonths: string[],
        shortMonths: string[],
        dates: string[],
        longDaysOfWeek: string[],
        shortDaysOfWeek: string[],
        narrowDaysOfWeek: string[]
    };

    constructor(@Optional() @Inject(MAT_DATE_LOCALE) public dateLocale: string,
        @Optional() @Inject(MAT_DAYJS_DATE_ADAPTER_OPTIONS) private options?: DayJsDateAdapterOptions) {
        super();

        this.initializeParser(dateLocale);
    }

    // TODO: Implement
    setLocale(locale: string) {
        super.setLocale(locale);

        const dayJsLocaleData = this.dayJs().localeData();
        this.localeData = {
            firstDayOfWeek: dayJsLocaleData.firstDayOfWeek(),
            longMonths: dayJsLocaleData.months(),
            shortMonths: dayJsLocaleData.monthsShort(),
            dates: range(31, (i) => this.createDate(2017, 0, i + 1).format('D')),
            longDaysOfWeek: range(7, (i) => this.dayJs().set('day', i).format('dddd')),
            shortDaysOfWeek: dayJsLocaleData.weekdaysShort(),
            narrowDaysOfWeek: dayJsLocaleData.weekdaysMin(),
        };
    }

    getYear(date: dayjs.Dayjs): number {
        return this.dayJs(date).year();
    }

    getMonth(date: dayjs.Dayjs): number {
        return this.dayJs(date).month();
    }

    getDate(date: dayjs.Dayjs): number {
        return this.dayJs(date).date();
    }

    getDayOfWeek(date: dayjs.Dayjs): number {
        return this.dayJs(date).day();
    }

    getMonthNames(style: 'long' | 'short' | 'narrow'): string[] {
        return style === 'long' ? this.localeData.longMonths : this.localeData.shortMonths;
    }

    getDateNames(): string[] {
        return this.localeData.dates;
    }

    getDayOfWeekNames(style: 'long' | 'short' | 'narrow'): string[] {
        if (style === 'long') {
            return this.localeData.longDaysOfWeek;
        }
        if (style === 'short') {
            return this.localeData.shortDaysOfWeek;
        }
        return this.localeData.narrowDaysOfWeek;
    }

    getYearName(date: dayjs.Dayjs): string {
        return this.dayJs(date).format('YYYY');
    }

    getFirstDayOfWeek(): number {
        return this.localeData.firstDayOfWeek;
    }

    getNumDaysInMonth(date: dayjs.Dayjs): number {
        return this.dayJs(date).daysInMonth();
    }

    clone(date: dayjs.Dayjs): dayjs.Dayjs {
        return date.clone();
    }

    createDate(year: number, month: number, date: number): dayjs.Dayjs {
        const returnDayjs = this.dayJs()
            .set('year', year)
            .set('month', month)
            .set('date', date);
        return returnDayjs;
    }

    today(): dayjs.Dayjs {
        return this.dayJs();
    }

    parse(value: any, parseFormat: string): dayjs.Dayjs | null {
        if (value && typeof value === 'string') {
            return this.dayJs(value, parseFormat, this.locale);
            //return this.dayJs(value, dayjs().localeData().longDateFormat(parseFormat), this.locale);
        }
        return value ? this.dayJs(value).locale(this.locale) : null;
    }

    format(date: dayjs.Dayjs, displayFormat: string): string {
        if (!this.isValid(date)) {
            throw Error('DayjsDateAdapter: Cannot format invalid date.');
        }
        return date.locale(this.locale).format(displayFormat);
    }

    addCalendarYears(date: dayjs.Dayjs, years: number): dayjs.Dayjs {
        return date.add(years, 'year');
    }

    addCalendarMonths(date: dayjs.Dayjs, months: number): dayjs.Dayjs {
        return date.add(months, 'month');
    }

    addCalendarDays(date: dayjs.Dayjs, days: number): dayjs.Dayjs {
        return date.add(days, 'day');
    }

    toIso8601(date: dayjs.Dayjs): string {
        return date.toISOString();
    }

    /**
     * Attempts to deserialize a value to a valid date object. This is different from parsing in that
     * deserialize should only accept non-ambiguous, locale-independent formats (e.g. a ISO 8601
     * string). The default implementation does not allow any deserialization, it simply checks that
     * the given value is already a valid date object or null. The `<mat-datepicker>` will call this
     * method on all of it's `@Input()` properties that accept dates. It is therefore possible to
     * support passing values from your backend directly to these properties by overriding this method
     * to also deserialize the format used by your backend.
     * @param value The value to be deserialized into a date object.
     * @returns The deserialized date object, either a valid date, null if the value can be
     *     deserialized into a null date (e.g. the empty string), or an invalid date.
     */
    deserialize(value: any): dayjs.Dayjs | null {
        let date;
        if (value instanceof Date) {
            date = this.dayJs(value);
        } else if (this.isDateInstance(value)) {
            // NOTE: assumes that cloning also sets the correct locale.
            return this.clone(value);
        }
        if (typeof value === 'string') {
            if (!value) {
                return null;
            }
            date = this.dayJs(value).toISOString();
        }
        if (date && this.isValid(date)) {
            return this.dayJs(date); // NOTE: Is this necessary since dayjs.Dayjs is immutable and Moment was not?
        }
        return super.deserialize(value);
    }

    isDateInstance(obj: any): boolean {
        return dayjs.isDayjs(obj);
    }

    isValid(date: dayjs.Dayjs): boolean {
        return this.dayJs(date).isValid();
    }

    invalid(): dayjs.Dayjs {
        return this.dayJs(null);
    }

    private dayJs(input?: any, format?: string, locale?: string): dayjs.Dayjs {
        if (!this.shouldUseUtc) {
            return dayjs(input, { format, locale }, locale);
        }
        return dayjs(input, { format, locale, utc: this.shouldUseUtc }, locale).utc();
    }

    private get shouldUseUtc(): boolean {
        const { useUtc }: DayJsDateAdapterOptions = this.options || {};
        return !!useUtc;
    }

    private initializeParser(dateLocale: string) {
        if (this.shouldUseUtc) {
            dayjs.extend(utc);
        }

        dayjs.extend(LocalizedFormat);
        dayjs.extend(customParseFormat);
        dayjs.extend(localeData);

        this.setLocale(dateLocale);
    }
}
