use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.query(
        "ALTER TABLE books
         ADD COLUMN search_vector tsvector NOT NULL DEFAULT ''::tsvector",
    )
    .statement()
    .await?;

    tx.query(
        "CREATE INDEX books_search_vector_gin
         ON books USING GIN (search_vector)",
    )
    .statement()
    .await?;

    tx.query(
        "CREATE UNIQUE INDEX book_images_one_primary_per_book
         ON book_images (book_id)
         WHERE is_primary",
    )
    .statement()
    .await?;

    tx.query(
        "CREATE FUNCTION refresh_book_search_vector(target_book_id uuid)
         RETURNS void AS $$
         UPDATE books AS b
         SET search_vector =
             setweight(to_tsvector('simple', coalesce(b.isbn, '')), 'A')
             || setweight(to_tsvector(
                  'simple',
                  coalesce(b.title->>'en', '') || ' ' || coalesce(b.title->>'km', '')
             ), 'A')
             || setweight(to_tsvector(
                  'simple',
                  coalesce(b.description->>'en', '') || ' ' || coalesce(b.description->>'km', '')
             ), 'B')
             || setweight(to_tsvector(
                  'simple',
                  coalesce((
                      SELECT string_agg(
                          concat_ws(' ', a.name->>'en', a.name->>'km'),
                          ' '
                      )
                      FROM author_book AS ab
                      JOIN authors AS a ON a.id = ab.author_id
                      WHERE ab.book_id = b.id
                  ), '')
             ), 'A')
         WHERE b.id = target_book_id;
         $$ LANGUAGE SQL",
    )
    .statement()
    .await?;

    tx.query(
        "CREATE FUNCTION refresh_book_search_vector_from_book()
         RETURNS trigger AS $$
         BEGIN
             PERFORM refresh_book_search_vector(NEW.id);
             RETURN NEW;
         END;
         $$ LANGUAGE plpgsql",
    )
    .statement()
    .await?;

    tx.query(
        "CREATE TRIGGER books_refresh_search_vector
         AFTER INSERT OR UPDATE OF isbn, title, description ON books
         FOR EACH ROW EXECUTE FUNCTION refresh_book_search_vector_from_book()",
    )
    .statement()
    .await?;

    tx.query(
        "CREATE FUNCTION refresh_book_search_vector_from_author_book()
         RETURNS trigger AS $$
         BEGIN
             IF TG_OP = 'DELETE' THEN
                 PERFORM refresh_book_search_vector(OLD.book_id);
                 RETURN OLD;
             END IF;

             IF TG_OP = 'UPDATE' AND OLD.book_id IS DISTINCT FROM NEW.book_id THEN
                 PERFORM refresh_book_search_vector(OLD.book_id);
             END IF;

             PERFORM refresh_book_search_vector(NEW.book_id);
             RETURN NEW;
         END;
         $$ LANGUAGE plpgsql",
    )
    .statement()
    .await?;

    tx.query(
        "CREATE TRIGGER author_book_refresh_search_vector
         AFTER INSERT OR UPDATE OR DELETE ON author_book
         FOR EACH ROW EXECUTE FUNCTION refresh_book_search_vector_from_author_book()",
    )
    .statement()
    .await?;

    tx.query(
        "CREATE FUNCTION refresh_book_search_vector_from_author()
         RETURNS trigger AS $$
         DECLARE
             affected_book_id uuid;
         BEGIN
             FOR affected_book_id IN
                 SELECT book_id FROM author_book WHERE author_id = NEW.id
             LOOP
                 PERFORM refresh_book_search_vector(affected_book_id);
             END LOOP;
             RETURN NEW;
         END;
         $$ LANGUAGE plpgsql",
    )
    .statement()
    .await?;

    tx.query(
        "CREATE TRIGGER authors_refresh_search_vector
         AFTER UPDATE OF name ON authors
         FOR EACH ROW EXECUTE FUNCTION refresh_book_search_vector_from_author()",
    )
    .statement()
    .await?;

    Ok(())
}
