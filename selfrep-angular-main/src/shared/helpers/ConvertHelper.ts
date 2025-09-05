import * as timezone from '@node_modules/dayjs/plugin/timezone'; // IMPORTANT: dependent on utc plugin (keep import order)
import * as utc from '@node_modules/dayjs/plugin/utc';
import * as dayjs from 'dayjs';
export class ConvertHelper {
    constructor() {
        // Registers dayJs plugins
        dayjs.extend(utc);
        dayjs.extend(timezone); // IMPORTANT: dependent on utc plugin  (keep call order)
    }

    static getUtcDateWithoutTime(inputDate: dayjs.Dayjs): dayjs.Dayjs {
        // create new date without time.
        let date = dayjs();
        date = date.year(inputDate.year());
        date = date.month(inputDate.month());
        date = date.date(inputDate.date());
        date = date.hour(0);
        date = date.minute(0);
        date = date.second(0);
        date = date.millisecond(0);
        // next lines convert to UTC
        let keepLocalTime = true;
        date = date.utc(keepLocalTime);
        return date;
    }
}
