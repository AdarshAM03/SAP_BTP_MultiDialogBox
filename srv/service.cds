// using my.bookshop as my from '../db/schema';

// service CatalogService {
//     @odata.draft.enabled
//     entity Books as projection on my.Books;
// }

using my.bookshop as my from '../db/schema';


service CatalogService {

    @odata.draft.enabled
    entity Books    as projection on my.Books;

    entity Chapters as projection on my.Chapters;

    entity IssueType as projection on my.IssueType;   // ✅ REQUIRED
}