export class EnumHelper {
    /**
     * Convert the given enum type to array
     * @param enumType
     */
    static convertEnumToArray(enumType: any): EnumObject[] {
        var array = [];
        for (const [propertyKey, propertyValue] of (<any>Object).entries(enumType)) {
            if (!Number.isNaN(Number(propertyKey))) {
                continue;
            }
            array.push({ id: propertyValue, name: propertyKey });
        }
        return array;
    }
}
export class EnumObject {
    id: string;
    name: string;
}
