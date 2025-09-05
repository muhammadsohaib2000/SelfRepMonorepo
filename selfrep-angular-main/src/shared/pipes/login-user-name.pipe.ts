import {Pipe, PipeTransform} from '@angular/core';
import replaceAll = abp.utils.replaceAll;

@Pipe({
    name: 'loginUserName'
})
export class LoginUserNamePipe implements PipeTransform {

    transform(shownUserName: string): string {
        var cleanUserName = shownUserName;
        cleanUserName = cleanUserName.replace('.', '');
        cleanUserName = cleanUserName.replace('\\', '');
        return cleanUserName;
    }

}
