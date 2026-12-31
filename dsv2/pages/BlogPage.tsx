import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Clock, Search, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { BLOG_ARTICLES } from '../data/blogData';
import {
  BrandImage,
  makeNavHandler,
  PageHero,
  Reveal,
  type NavigateFn,
} from '../components/SharedUI';

interface BlogPageProps {
  onNavigate: NavigateFn;
}

export const BlogPage: React.FC<BlogPageProps> = ({ onNavigate }) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = useMemo(
    () => Array.from(new Set(BLOG_ARTICLES.map((a) => a.category))),
    [],
  );

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BLOG_ARTICLES.filter((article) => {
      if (categoryFilter !== 'all' && article.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q)
      );
    });
  }, [query, categoryFilter]);

  const hasActiveFilters = query.trim() !== '' || categoryFilter !== 'all';

  const resetFilters = () => {
    setQuery('');
    setCategoryFilter('all');
  };

  return (
    <div className="ds-page">
      <PageHero
        kicker="Learning Journal"
        title="DivyaShakti Blog"
        subtitle="Educational reflections, study guides, and traditional perspectives on angelic studies, occult learning paths, and mindful everyday practices."
        bgImage={SITE_CONFIG.assets.offerCelestialArt}
      />

      <section className="section-pad" aria-labelledby="blog-catalog-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <span className="section-kicker">Featured Reads</span>
            <h2 className="section-title" id="blog-catalog-heading">
              Explore Articles &amp; Guides
            </h2>
            <p className="section-lead">
              Thoughtful introductions exploring ancient wisdom in a modern, structured way.
            </p>
          </Reveal>

          <div className="ds-filter-bar" role="region" aria-label="Filter blog articles">
            <div className="ds-search-wrap">
              <Search size={17} className="ds-search-icon" aria-hidden="true" />
              <input
                type="search"
                className="form-input ds-search-input"
                placeholder="Search articles..."
                aria-label="Search blog articles"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="ds-filter-selects">
              <select
                className="form-select ds-filter-select"
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Topics</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button type="button" className="ds-reset-btn" onClick={resetFilters}>
                <X size={14} aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            )}
          </div>

          <div className="ds-results-meta">
            <span>
              Showing <strong className="tabular-nums">{filteredArticles.length}</strong> of{' '}
              <strong className="tabular-nums">{BLOG_ARTICLES.length}</strong> articles
            </span>
          </div>

          {filteredArticles.length > 0 ? (
            <div className="ds-blog-grid">
              {filteredArticles.map((article, idx) => (
                <Reveal key={article.slug} delayMs={idx * 60}>
                  <article className="ds-program-card">
                    <a
                      href={`/blog/${article.slug}`}
                      onClick={makeNavHandler(onNavigate, `/blog/${article.slug}`)}
                      className="ds-program-media ds-blog-card-media-link"
                      aria-label={`Read ${article.title}`}
                    >
                      <BrandImage
                        src={article.image}
                        alt={article.imageAlt}
                        className="ds-program-img"
                        fallbackTitle={article.title}
                      />
                    </a>
                    <div className="ds-program-body">
                      <div className="ds-meta-line">
                        <span>{article.category}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span className="ds-blog-read-time">
                          <Clock size={12} aria-hidden="true" />
                          <span>{article.readTime}</span>
                        </span>
                      </div>
                      <h3 className="ds-program-title">
                        <a
                          href={`/blog/${article.slug}`}
                          onClick={makeNavHandler(onNavigate, `/blog/${article.slug}`)}
                          className="ds-blog-card-title-link"
                        >
                          {article.title}
                        </a>
                      </h3>
                      <p className="ds-program-desc">{article.excerpt}</p>
                      <div className="ds-program-footer">
                        <a
                          href={`/blog/${article.slug}`}
                          onClick={makeNavHandler(onNavigate, `/blog/${article.slug}`)}
                          className="btn btn-primary btn-block"
                        >
                          <BookOpen size={15} aria-hidden="true" />
                          <span>Read Article</span>
                        </a>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="ds-empty-state">
              <h3>No articles match your search.</h3>
              <p>Try another keyword or clear your active topic filter.</p>
              <button type="button" className="btn btn-outline-dark" onClick={resetFilters}>
                Show All Articles
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="section-pad ds-section-alt" aria-labelledby="blog-cta-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <span className="section-kicker">Continue Learning</span>
            <h2 className="section-title" id="blog-cta-heading">
              Ready to Explore Guided Programs?
            </h2>
            <p className="section-lead">
              Explore live workshops, self-paced tracks, and practical remedy guides.
            </p>
            <div className="ds-hero-cta-row ds-center-row ds-courses-compare-cta">
              <a
                href="/offerings"
                onClick={makeNavHandler(onNavigate, '/offerings')}
                className="btn btn-primary"
              >
                <span>Explore Offerings</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <a
                href="/contact"
                onClick={makeNavHandler(onNavigate, '/contact')}
                className="btn btn-outline-dark"
              >
                <span>Contact Us</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
