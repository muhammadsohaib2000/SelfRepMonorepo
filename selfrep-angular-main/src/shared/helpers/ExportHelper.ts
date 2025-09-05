import * as XLSX from 'xlsx';
import * as _ from 'lodash';
export class ExportData {
    exportDataSource;
    exportHeaders;
    exportColumnsWidth;
    entity;
}
export class ExportHelper {
    static fileName: string = 'SelfRep_Data'
    static getBookFromFile(evt, entity, update: boolean) {
        return new Promise((resolve, reject) => {
            let isExcelFile: boolean;
            let wb: XLSX.WorkBook;
            const target: DataTransfer = <DataTransfer>(evt.target);
            isExcelFile = !!target.files[0].name.match(/(.xls|.xlsx)/);
            if (isExcelFile) {
                const reader: FileReader = new FileReader();
                reader.onload = (e: any) => {
                    /* read workbook */
                    const bstr: string = e.target.result;
                    wb = XLSX.read(bstr, { type: 'binary' });
                };
                reader.readAsBinaryString(target.files[0]);
                reader.onloadend = (e) => {
                    if (update) {
                        const workBookNew: XLSX.WorkBook = XLSX.utils.book_new();
                        wb.SheetNames.forEach((v, i) => {
                            if (v != entity) {
                                XLSX.utils.book_append_sheet(workBookNew, wb.Sheets[v], wb.SheetNames[i]);
                            }
                        });
                        resolve(workBookNew);
                    } else {
                        resolve(wb);
                    }
                }
            } else {
                reject('The file is not an excel');
            }
        })
    }
    static getDataFromBook(wb, entity, entityColumns) {
        return new Promise((resolve, reject) => {
            let data;
            let keys: string[];
            const ws: XLSX.WorkSheet = wb.Sheets[entity];
            if (ws === undefined) {
                reject("No hay data en el Book");
                return;
            }
            entityColumns.push({ property: 'id', displayName: 'ID', export: true });
            /* save data */
            data = XLSX.utils.sheet_to_json(ws);
            // keys = Object.keys(data[0]);
            var items = data;
            var keyMapping = { oldKey: 'newKey' /*...*/ }
            entityColumns.forEach(element => {
                keyMapping[element['displayName']] = element['property'];
            });
            var remappedItems = items.map((item) => {
                return _(item)
                    .mapKeys(function (v, k) { return keyMapping[k] })
                    .value()
            })
            resolve(remappedItems);
        })
    }
    static createFile(workbook, ed) {
        return new Promise((resolve, reject) => {
            const workSheet = XLSX.utils.json_to_sheet([ed.exportHeaders], { skipHeader: true });
            XLSX.utils.sheet_add_json(workSheet, ed.exportDataSource, { skipHeader: true, origin: "A2" })
            workSheet['!cols'] = ed.exportColumnsWidth;
            XLSX.utils.book_append_sheet(workbook, workSheet, ed.entity);
            XLSX.writeFile(workbook, `${this.fileName}.xlsx`);
            resolve('createFile done');
        });
    }
}
