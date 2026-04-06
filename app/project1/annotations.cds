using CatalogService as service from '../../srv/service';
using from '../../db/schema';


annotate service.Books with @(

    Capabilities.FilterRestrictions: {
        FilterExpressionRestrictions: [
            { Property: bookid, AllowedExpressions: 'SingleRange' },
            { Property: title, AllowedExpressions: 'SingleRange' },
            { Property: stock, AllowedExpressions: 'SingleRange' }
        ]
    },

    UI.SelectionFields: [
        bookid,
        title,
        stock
    ],

    UI.FieldGroup #GeneratedGroup : {
        $Type : 'UI.FieldGroupType',
        Data : [
            {
                $Type : 'UI.DataField',
                Label : 'bookid',
                Value : bookid,
            },
            {
                $Type : 'UI.DataField',
                Label : 'bookidpad',
                Value : bookidpad,
            },
            {
                $Type : 'UI.DataField',
                Label : 'bookidchar',
                Value : bookidchar,
            },
            {
                $Type : 'UI.DataField',
                Label : 'title',
                Value : title,
            },
            {
                $Type : 'UI.DataField',
                Label : 'stock',
                Value : stock,
            },
        ],
    },

    UI.Facets : [
        {
            $Type : 'UI.ReferenceFacet',
            ID : 'GeneratedFacet1',
            Label : 'General Information',
            Target : '@UI.FieldGroup#GeneratedGroup',
        },
        {
            $Type : 'UI.ReferenceFacet',
            Label : 'Chapters',
            ID : 'Chapters',
            Target : 'chapters/@UI.LineItem#Chapters',
        },
    ],

    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Label : 'bookid',
            Value : bookid,
        },
        {
            $Type : 'UI.DataField',
            Label : 'bookidpad',
            Value : bookidpad,
        },
        {
            $Type : 'UI.DataField',
            Label : 'bookidchar',
            Value : bookidchar,
        },
        {
            $Type : 'UI.DataField',
            Label : 'title',
            Value : title,
        },
        {
            $Type : 'UI.DataField',
            Label : 'stock',
            Value : stock,
        },
    ],
);
annotate service.Chapters with @(
    UI.LineItem #Chapters : [
        {
            $Type : 'UI.DataField',
            Value : book_bookid,
            Label : 'book_bookid',
        },
        {
            $Type : 'UI.DataField',
            Value : chapterid,
            Label : 'chapterid',
        },
        {
            $Type : 'UI.DataField',
            Value : chapterNumber,
            Label : 'chapterNumber',
        },
        {
            $Type : 'UI.DataField',
            Value : title,
            Label : 'title',
        },
        {
            $Type : 'UI.DataField',
            Value : pageStart,
            Label : 'pageStart',
        },
        {
            $Type : 'UI.DataField',
            Value : pageEnd,
            Label : 'pageEnd',
        },
    ]
);

