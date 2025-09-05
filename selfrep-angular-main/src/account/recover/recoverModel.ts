export interface IRecoverModel {
    emailAddress: string;
}

export class RecoverModel implements IRecoverModel {

    static fromJS(data: any): RecoverModel {
        data = typeof data === 'object' ? data : {};
        const result = new RecoverModel();
        result.init(data);
        return result;
    }
    emailAddress: string;

    constructor(data?: IRecoverModel) {
        if (data) {
            for (const property in data) {
                if (data.hasOwnProperty(property)) {
                    (<any>this)[property] = (<any>data)[property];
                }
            }
        }
    }

    init(data?: any) {
        if (data) {
            this.emailAddress = data['emailAddress'];
        }
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data['emailAddress'] = this.emailAddress;
        return data;
    }

    clone(): RecoverModel {
        const json = this.toJSON();
        const result = new RecoverModel();
        result.init(json);
        return result;
    }
}
