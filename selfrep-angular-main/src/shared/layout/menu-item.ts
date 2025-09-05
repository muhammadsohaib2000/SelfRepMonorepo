export class MenuItem {
    name = '';
    permissionName = '';
    icon = '';
    route = '';
    items: MenuItem[];
    needLicence = false;
    functionExec: (x: any) => void;
    hasActiveLicence = true;
    isActive = false;

    constructor(name: string, permissionName: string, icon: string, route: string, childItems: MenuItem[] = null,
        needLicence = false, functionExec: (x: any) => void = undefined) {
        this.name = name;
        this.permissionName = permissionName;
        this.icon = icon;
        this.route = route;
        this.needLicence = needLicence;
        this.functionExec = functionExec;

        if (childItems) {
            this.items = childItems;
        } else {
            this.items = [];
        }
    }

    activate() {
        this.isActive = true;
    }
}

//export class MenuItem {
//  id: number;
//  parentId: number;
//  label: string;
//  route: string;
//  icon: string;
//  permissionName: string;
//  isActive?: boolean;
//  isCollapsed?: boolean;
//  children: MenuItem[];

//  constructor(
//    label: string,
//    route: string,
//    icon: string,
//    permissionName: string = null,
//    children: MenuItem[] = null
//  ) {
//    this.label = label;
//    this.route = route;
//    this.icon = icon;
//    this.permissionName = permissionName;
//    this.children = children;
//  }
//}
