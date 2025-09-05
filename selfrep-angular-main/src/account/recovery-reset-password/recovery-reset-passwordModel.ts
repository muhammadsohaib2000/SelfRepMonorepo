export interface IResetPasswordViewModel {
    UserId: number;
    Token: string;
    NewPassword: string;
}

export class ResetPasswordViewModel implements IResetPasswordViewModel {
    UserId: number;
    Token: string;
    NewPassword: string;

    constructor(data?: IResetPasswordViewModel) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

    init(data?: any) {
        if (data) {
            this.UserId = data["UserId"];
            this.Token = data["Token"];
            this.NewPassword = data["NewPassword"];
        }
    }

    static fromJS(data: any): ResetPasswordViewModel {
        data = typeof data === 'object' ? data : {};
        let result = new ResetPasswordViewModel();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["UserId"] = this.UserId;
        data["Token"] = this.Token;
        data["NewPassword"] = this.NewPassword;
        return data;
    }

    clone(): ResetPasswordViewModel {
        const json = this.toJSON();
        let result = new ResetPasswordViewModel();
        result.init(json);
        return result;
    }
}
