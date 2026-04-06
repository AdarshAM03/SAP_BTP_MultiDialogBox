namespace my.bookshop;

entity Books {
  key bookid     : Integer;
      bookidpad  : String(10);
      bookidchar : String(10);

      title      : String(111);
      stock      : Integer;

      // Composition → One book has many chapters
      chapters   : Composition of many Chapters
                     on chapters.book = $self;
}

entity Chapters {
  key chapterid     : UUID;

      book_id       : Integer @readonly;
      book          : Association to Books;

      chapterNumber : Integer;
      title         : String(200);
      MultiVal      : String;
      pageStart     : Integer;
      pageEnd       : Integer;
      description   : String(500);
}

entity IssueType {
  key code : String(30);
      text : String(100);
}
