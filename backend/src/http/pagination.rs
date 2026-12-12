use laravel::validation::InvalidInput;

pub const DEFAULT_PER_PAGE: u64 = 20;
pub const MAX_PER_PAGE: u64 = 100;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub struct Pagination {
    pub page: u64,
    pub per_page: u64,
    pub offset: u64,
}

impl Pagination {
    pub fn new(page: Option<u64>, per_page: Option<u64>) -> Result<Self, InvalidInput> {
        let page = page.unwrap_or(1);
        let per_page = per_page.unwrap_or(DEFAULT_PER_PAGE);
        let mut errors = InvalidInput::new();

        if page == 0 {
            errors.add("page", "Page must be greater than zero.");
        }

        if per_page == 0 || per_page > MAX_PER_PAGE {
            errors.add("per_page", format!("Page size must be between 1 and {MAX_PER_PAGE}."));
        }

        let offset = match page
            .checked_sub(1)
            .and_then(|page_index| page_index.checked_mul(per_page))
        {
            Some(offset) if offset <= i64::MAX as u64 => offset,
            _ => {
                errors.add("page", "Page is outside the supported range.");
                0
            }
        };

        if !errors.is_empty() {
            return Err(errors);
        }

        Ok(Self { page, per_page, offset })
    }
}

#[cfg(test)]
mod tests {
    use super::{DEFAULT_PER_PAGE, MAX_PER_PAGE, Pagination};

    #[test]
    fn applies_safe_defaults() {
        assert_eq!(
            Pagination::new(None, None),
            Ok(Pagination {
                page: 1,
                per_page: DEFAULT_PER_PAGE,
                offset: 0,
            })
        );
    }

    #[test]
    fn rejects_invalid_pages_and_page_sizes() {
        assert!(Pagination::new(Some(0), Some(10)).is_err());
        assert!(Pagination::new(Some(1), Some(MAX_PER_PAGE + 1)).is_err());
        assert!(Pagination::new(Some(u64::MAX), Some(MAX_PER_PAGE)).is_err());
    }
}
