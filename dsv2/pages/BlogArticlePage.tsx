import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock, Link2 } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { BLOG_ARTICLES, type BlogArticle } from '../data/blogData';
import {
  BrandImage,
  makeNavHandler,
  Reveal,
  type NavigateFn,
} from '../components/SharedUI';

interface BlogArticlePageProps {
  article: BlogArticle;
  onNavigate: NavigateFn;
}

export const BlogArticlePage: React.FC<BlogArticlePageProps> = ({
  article,
  onNavigate,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [article.slug]);

  const relatedArticles = [
    ...BLOG_ARTICLES.filter(
      (item) => item.slug !== article.slug && item.category === article.category,
    ),
    ...BLOG_ARTICLES.filter(
      (item) => item.slug !== article.slug && item.category !== article.category,
    ),
  ].slice(0, 3);

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}/blog/${article.slug}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const temp = document.createElement('input');
        temp.value = shareUrl;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="ds-page">
      <article className="section-pad ds-article-section" aria-labelledby="article-page-title">
        <div className="container">
          <div className="ds-article-shell">
            <header className="ds-article-header">
              <div className="ds-article-meta-row">
                <div className="ds-meta-line">
                  <span>{article.category}</span>
                  <span aria-hidden="true">&middot;</span>
                  <span className="ds-blog-read-time">
                    <Clock size={13} aria-hidden="true" />
                    <span>{article.readTime}</span>
                  </span>
                </div>

                <button
                  type="button"
                  className="ds-article-share-btn"
                  onClick={handleCopyLink}
                  aria-label="Copy link to this article"
                >
                  {copied ? (
                    <>
                      <Check size={14} aria-hidden="true" />
                      <span>Link Copied</span>
                    </>
                  ) : (
                    <>
                      <Link2 size={14} aria-hidden="true" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>

              <h1 className="ds-article-title" id="article-page-title">
                {article.title}
              </h1>
              <p className="ds-article-lead">{article.excerpt}</p>
            </header>

            <div className="ds-article-media">
              <BrandImage
                src={article.image}
                alt={article.imageAlt}
                className="ds-article-img"
                fallbackTitle={article.title}
                loading="eager"
              />
            </div>

            <div className="ds-article-body">
              {article.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="ds-article-note" role="note">
              <strong>Educational Note:</strong> Articles published by {SITE_CONFIG.brandName}{' '}
              explore spiritual and traditional subjects for personal learning and reflection,
              without medical, financial, or legal guarantees.
            </div>

            <div className="ds-article-callout">
              <div className="ds-article-callout-copy">
                <span className="section-kicker">Continue Your Learning</span>
                <h2 className="ds-article-callout-title">
                  Explore Guided Study &amp; Resources
                </h2>
                <p className="ds-article-callout-desc">
                  Ready to move from reading to structured practice? Visit the related offering
                  connected to this article.
                </p>
              </div>
              <div className="ds-article-callout-actions">
                <a
                  href={article.relatedPath}
                  onClick={makeNavHandler(onNavigate, article.relatedPath)}
                  className="btn btn-primary"
                >
                  <span>{article.relatedLabel}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
                <a
                  href="/blog"
                  onClick={makeNavHandler(onNavigate, '/blog')}
                  className="btn btn-outline-dark"
                >
                  <ArrowLeft size={15} aria-hidden="true" />
                  <span>All Articles</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </article>

      <section className="section-pad ds-section-alt" aria-labelledby="more-articles-heading">
        <div className="container">
          <Reveal className="section-header-center">
            <span className="section-kicker">Learning Journal</span>
            <h2 className="section-title" id="more-articles-heading">
              More Articles &amp; Guides
            </h2>
            <p className="section-lead">
              Continue reading across angelic studies, learning guides, and traditional remedies.
            </p>
          </Reveal>

          <div className="ds-blog-grid">
            {relatedArticles.map((item, idx) => (
              <Reveal key={item.slug} delayMs={idx * 60}>
                <article className="ds-program-card">
                  <a
                    href={`/blog/${item.slug}`}
                    onClick={makeNavHandler(onNavigate, `/blog/${item.slug}`)}
                    className="ds-program-media ds-blog-card-media-link"
                    aria-label={`Read ${item.title}`}
                  >
                    <BrandImage
                      src={item.image}
                      alt={item.imageAlt}
                      className="ds-program-img"
                      fallbackTitle={item.title}
                    />
                  </a>
                  <div className="ds-program-body">
                    <div className="ds-meta-line">
                      <span>{item.category}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span className="ds-blog-read-time">
                        <Clock size={12} aria-hidden="true" />
                        <span>{item.readTime}</span>
                      </span>
                    </div>
                    <h3 className="ds-program-title">
                      <a
                        href={`/blog/${item.slug}`}
                        onClick={makeNavHandler(onNavigate, `/blog/${item.slug}`)}
                        className="ds-blog-card-title-link"
                      >
                        {item.title}
                      </a>
                    </h3>
                    <p className="ds-program-desc">{item.excerpt}</p>
                    <div className="ds-program-footer">
                      <a
                        href={`/blog/${item.slug}`}
                        onClick={makeNavHandler(onNavigate, `/blog/${item.slug}`)}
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
        </div>
      </section>
    </div>
  );
};
