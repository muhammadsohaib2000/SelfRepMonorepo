export class FormatHelper {
    static firstCharToUpperCase(value: string): string {
        return value.charAt(0).toUpperCase() + value.slice(1);;
    }
    // example:  FormatHelper.stringBuilder('text with {0} parameter(s)', '1');
    static stringBuilder(str: string, ...val: string[]) {
        for (let index = 0; index < val.length; index++) {
            str = str.replace(`{${index}}`, val[index]);
        }
        return str;
    }
}
