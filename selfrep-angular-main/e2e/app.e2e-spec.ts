import { SelfRepTemplatePage } from './app.po';

describe('SelfRep App', function () {
    let page: SelfRepTemplatePage;

    beforeEach(() => {
        page = new SelfRepTemplatePage();
    });

    it('should display message saying app works', () => {
        page.navigateTo();
        expect(page.getParagraphText()).toEqual('app works!');
    });
});

