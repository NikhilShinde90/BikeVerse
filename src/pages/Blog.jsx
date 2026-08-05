import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getImageUrl } from "../utils/urlHelpers";
import {
  FiSearch,
  FiClock,
  FiUser,
  FiArrowRight,
  FiBookOpen,
  FiX,
  FiShare2,
  FiThumbsUp,
  FiMail,
  FiCheckCircle,
  FiTag,
  FiTrendingUp,
} from "react-icons/fi";

import "../styles/Blog.css";

const CATEGORIES = [
  "All Articles",
  "Superbike Reviews",
  "Buying Guides",
  "Maintenance & Tech",
  "Electric Bikes",
];

const BLOG_POSTS = [
  {
    id: 1,
    title: "Kawasaki Ninja H2: 300+ HP Supercharged Beast Tested",
    category: "Superbike Reviews",
    date: "Aug 4, 2026",
    readTime: "6 min read",
    author: "Alex Rivera",
    authorRole: "Senior Moto Journalist",
    image: "/Images/Ninja H2.png",
    featured: true,
    excerpt:
      "We took the legendary 998cc supercharged Ninja H2 onto the track to push its centrifugal supercharger to absolute limits. Here is our raw breakdown of power, aero winglets, and electronics.",
    tags: ["Kawasaki", "Supercharged", "Track Review", "Hypersport"],
    content: `
      ### The Apex of Motorcycle Engineering
      The Kawasaki Ninja H2 represents a radical departure from conventional superbike design. Driven by a 998cc in-line four engine equipped with a proprietary centrifugal supercharger designed in-house by Kawasaki Aerospace Division, the H2 delivers arm-stretching acceleration unlike anything else on two wheels.

      #### Key Performance Highlights:
      - **Supercharged Power Engine**: Produces a mind-bending 228+ HP in street-legal trim and over 310 HP in H2R track configuration.
      - **Aerodynamic Winglets**: Designed by Kawasaki Heavy Industries to generate high-speed downforce and stabilize front-wheel lift over 250 km/h.
      - **Trellis Frame Rigidity**: High-tensile steel trellis frame designed for high-speed stability while dissipating engine heat effectively.

      #### Riding Dynamics & Electronics
      With 9-level KTRC (Kawasaki Traction Control), launch control mode, and Brembo Stylema monobloc calipers, the Ninja H2 translates raw mechanical force into precision cornering and surgical braking control.
    `,
  },
  {
    id: 2,
    title: "Top 5 High-Performance Sports Bikes in 2026",
    category: "Buying Guides",
    date: "Aug 2, 2026",
    readTime: "5 min read",
    author: "Elena Rostova",
    authorRole: "Superbike Specialist",
    image: "/Images/F450.jpg",
    featured: false,
    excerpt:
      "Comparing horsepower, weight-to-power ratios, and track lap times across the top flagship sportbikes available in the market this year.",
    tags: ["Top 5", "Sports Bikes", "Buyer Guide", "Comparison"],
    content: `
      ### Choosing Your Next Track Machine
      The 2026 flagship sportbike category is fiercely competitive. Manufacturers have refined cornering ABS, semi-active electronic suspension, and lightweight carbon composites to deliver unprecedented track lap times.

      #### Top Contenders Analyzed:
      1. **BMW S1000RR M Package**: Dynamic DDC electronic damping, shift cam valve technology, and razor-sharp agility.
      2. **Ducati Panigale V4 S**: Desmosedici Stradale V4 engine delivering 215 HP with GP-derived aerodynamic wings.
      3. **Kawasaki Ninja H2**: Unrivaled forced-induction torque delivery for high-speed highway and track domination.
      4. **Yamaha YZF-R1M**: Öhlins Electronic Racing Suspension (ERS) and telemetry data-logging package.
      5. **Aprilia RSV4 Factory**: V4 rumble with class-leading chassis geometry and adjustable swingarm pivot.
    `,
  },
  {
    id: 3,
    title: "The Rise of High-Speed Electric Motorcycles",
    category: "Electric Bikes",
    date: "Jul 28, 2026",
    readTime: "7 min read",
    author: "Marcus Chen",
    authorRole: "EV Tech Analyst",
    image: "/Images/EE.jpg",
    featured: false,
    excerpt:
      "Instant torque, liquid-cooled battery packs, and zero emissions: how electric powertrains are disrupting motorcycle performance paradigms.",
    tags: ["EV", "Electric Motorbike", "Future Mobility", "Tech"],
    content: `
      ### Instant Torque Revolution
      Electric motorcycles have evolved from city commuters into high-performance highway cruisers and track contenders. With zero lag and 100% torque available from 0 RPM, electric sports bikes deliver instant corner exits.

      #### Technical Breakthroughs in 2026:
      - **Liquid-Cooled Battery Architectures**: 800V architectures allowing 10% to 80% rapid charging in under 15 minutes.
      - **Regenerative Braking Dialing**: Adjustable engine-braking feel that recharges battery power on downhill mountain passes.
      - **Maintenance Simplicity**: No oil changes, valve adjustments, or clutch replacements required.
    `,
  },
  {
    id: 4,
    title: "Essential Chain Care & Engine Maintenance Guide",
    category: "Maintenance & Tech",
    date: "Jul 20, 2026",
    readTime: "6 min read",
    author: "Dave Miller",
    authorRole: "Master Workshop Mechanic",
    image: "/Images/RS.jpg",
    featured: false,
    excerpt:
      "Extend your drive chain lifespan and prevent costly engine wear with these 5 simple maintenance habits every rider must master.",
    tags: ["Maintenance", "Chain Care", "DIY", "Motorcycle Safety"],
    content: `
      ### Keeping Your Ride Smooth & Reliable
      A well-maintained motorcycle not only rides smoother but also retains its resale value and ensures rider safety during high-speed highway trips.

      #### Step-by-Step Chain Care:
      1. **Clean Every 500 KM**: Use a dedicated chain cleaner and Grunge Brush to strip old grit and road dirt.
      2. **Check Chain Slack**: Measure slack at the midpoint of the lower chain run (typically 25-35 mm depending on manual specs).
      3. **Apply High-Viscosity Lube**: Lubricate the inside roll face of the chain while rotating the rear wheel by hand.
      4. **Inspect Sprocket Teeth**: Check for hooked or worn sprocket teeth that cause uneven drive snatching.
    `,
  },
  {
    id: 5,
    title: "Cruiser vs Sports Bike: Which Rider Are You?",
    category: "Buying Guides",
    date: "Jul 15, 2026",
    readTime: "4 min read",
    author: "Elena Rostova",
    authorRole: "Superbike Specialist",
    image: "/Images/meteor350.jpg",
    featured: false,
    excerpt:
      "Comfort versus aerodynamics: breaking down riding posture, torque delivery, and touring capabilities between cruiser and sportbike classes.",
    tags: ["Cruiser", "Sports Bike", "Riding Styles", "Guide"],
    content: `
      ### Finding Your Ideal Riding Posture
      Choosing between a relaxed cruiser and a aggressive sports bike comes down to how and where you spend most of your riding hours.

      #### Cruiser Characteristics:
      - Low seat height and forward foot controls for relaxed long-distance touring.
      - High low-end torque for effortless low-RPM cruising without frequent gear changes.

      #### Sports Bike Characteristics:
      - Tuck posture with rear-set footpegs for aerodynamic efficiency and maximum lean angle.
      - High-revving engines that deliver explosive power high in the RPM band.
    `,
  },
  {
    id: 6,
    title: "Understanding Motorcycle Electronics: IMU & Cornering ABS",
    category: "Maintenance & Tech",
    date: "Jul 10, 2026",
    readTime: "8 min read",
    author: "Marcus Chen",
    authorRole: "EV Tech Analyst",
    image: "/Images/ninja.jpg",
    featured: false,
    excerpt:
      "How 6-axis Inertial Measurement Units calculate lean angles, pitch, and roll 100 times per second to keep modern riders safe.",
    tags: ["Electronics", "IMU", "Safety", "Cornering ABS"],
    content: `
      ### The Silent Guardian in Your Dashboard
      Modern motorcycles carry computing power equivalent to high-end laptops. Central to this safety suite is the 6-Axis IMU (Inertial Measurement Unit).

      #### What the IMU Measures:
      - **Pitch**: Forward dive under braking and backward squat under hard acceleration.
      - **Roll**: Lean angle while leaning into high-speed corners.
      - **Yaw**: Rotation around the vertical axis during rear-wheel slides.

      Combined with Lean-Sensitive Cornering ABS and Wheelie Control, the ECU modulates brake pressure and throttle butterfly valves to preserve traction.
    `,
  },
];

const Blog = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("All Articles");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeArticle, setActiveArticle] = useState(null);
  const [emailInput, setEmailInput] = useState("");
  const [likes, setLikes] = useState({});

  // Filter posts based on category and search query
  const filteredPosts = BLOG_POSTS.filter((post) => {
    const matchesCategory =
      selectedCategory === "All Articles" || post.category === selectedCategory;
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  const featuredPost = BLOG_POSTS.find((p) => p.featured) || BLOG_POSTS[0];

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!emailInput || !emailInput.includes("@")) {
      toast.warning("Please enter a valid email address");
      return;
    }
    toast.success("Subscribed successfully! Welcome to BikeVerse Insights 🏍️");
    setEmailInput("");
  };

  const handleLike = (articleId) => {
    setLikes((prev) => ({
      ...prev,
      [articleId]: (prev[articleId] || 0) + 1,
    }));
    toast.info("Thanks for liking this article!");
  };

  return (
    <div className="blog-page-container">
      {/* HERO SECTION */}
      <section className="blog-hero">
        <div className="blog-hero-overlay"></div>
        <div className="blog-hero-content">
          <span className="blog-badge">
            <FiBookOpen /> BikeVerse Journal
          </span>
          <h1>Motorcycle News, Tech & Riding Insights</h1>
          <p>
            Explore deep dives into superbike performance, maintenance tutorials, and future mobility.
          </p>

          {/* SEARCH BAR */}
          <div className="blog-search-box">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search reviews, maintenance tips, or bike models..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="clear-search-btn"
                onClick={() => setSearchQuery("")}
              >
                <FiX />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* CATEGORY TABS */}
      <div className="blog-category-nav">
        <div className="category-scroll-wrapper">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`cat-pill ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <main className="blog-main-content">
        {/* FEATURED SPOTLIGHT ARTICLE (Only on "All Articles" tab when search is clear) */}
        {selectedCategory === "All Articles" && !searchQuery && (
          <section className="featured-banner-section">
            <div className="featured-card">
              <div className="featured-image-wrapper">
                <img
                  src={getImageUrl(featuredPost.image)}
                  alt={featuredPost.title}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg";
                  }}
                />
                <span className="featured-tag">
                  <FiTrendingUp /> SPOTLIGHT ARTICLE
                </span>
              </div>

              <div className="featured-details">
                <div className="article-meta">
                  <span className="cat-badge">{featuredPost.category}</span>
                  <span className="meta-item">
                    <FiClock /> {featuredPost.readTime}
                  </span>
                  <span className="meta-item">{featuredPost.date}</span>
                </div>

                <h2>{featuredPost.title}</h2>
                <p>{featuredPost.excerpt}</p>

                <div className="author-row">
                  <div className="author-info">
                    <div className="author-avatar">
                      <FiUser />
                    </div>
                    <div>
                      <span className="author-name">{featuredPost.author}</span>
                      <span className="author-role">{featuredPost.authorRole}</span>
                    </div>
                  </div>

                  <button
                    className="read-article-btn"
                    onClick={() => setActiveArticle(featuredPost)}
                  >
                    Read Full Story <FiArrowRight />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ARTICLES GRID SECTION */}
        <section className="articles-section">
          <div className="section-header">
            <h3>
              {selectedCategory === "All Articles"
                ? "Latest Articles"
                : `${selectedCategory}`}
              <span className="count-pill">{filteredPosts.length} Articles</span>
            </h3>
          </div>

          {filteredPosts.length === 0 ? (
            <div className="no-articles-found">
              <FiBookOpen className="empty-icon" />
              <h4>No articles match your search</h4>
              <p>Try searching for terms like "Ninja", "Maintenance", or "Electric"</p>
              <button
                className="reset-search-btn"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All Articles");
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="articles-grid">
              {filteredPosts.map((post) => (
                <article key={post.id} className="post-card">
                  <div className="post-card-image">
                    <img
                      src={getImageUrl(post.image)}
                      alt={post.title}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src =
                          "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg";
                      }}
                    />
                    <span className="post-cat-badge">{post.category}</span>
                  </div>

                  <div className="post-card-body">
                    <div className="post-meta-top">
                      <span>
                        <FiClock /> {post.readTime}
                      </span>
                      <span>{post.date}</span>
                    </div>

                    <h4 className="post-title">{post.title}</h4>
                    <p className="post-excerpt">{post.excerpt}</p>

                    <div className="post-tags">
                      {post.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="tag-chip">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="post-card-footer">
                      <div className="post-author-sm">
                        <FiUser /> {post.author}
                      </div>

                      <button
                        className="read-more-link"
                        onClick={() => setActiveArticle(post)}
                      >
                        Read More <FiArrowRight />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* NEWSLETTER SECTION */}
        <section className="newsletter-card">
          <div className="newsletter-content">
            <div className="newsletter-icon">
              <FiMail />
            </div>
            <div className="newsletter-text">
              <h3>Stay Ahead in the Riding World</h3>
              <p>
                Get exclusive superbike reviews, maintenance checklists, and release updates delivered to your inbox every week.
              </p>
            </div>
          </div>

          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <input
              type="email"
              placeholder="Enter your email address..."
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
            />
            <button type="submit" className="subscribe-btn">
              Subscribe <FiCheckCircle />
            </button>
          </form>
        </section>

        {/* BROWSE BIKES CTA */}
        <section className="blog-cta-banner">
          <div className="cta-content">
            <h2>Ready to Experience the Thrill?</h2>
            <p>
              Explore our wide range of sportbikes, cruisers, and electric motorcycles today.
            </p>
          </div>
          <button
            className="browse-bikes-btn"
            onClick={() => navigate("/categories")}
          >
            Browse Categories <FiArrowRight />
          </button>
        </section>
      </main>

      {/* FULL ARTICLE READING MODAL */}
      {activeArticle && (
        <div className="article-modal-backdrop" onClick={() => setActiveArticle(null)}>
          <div
            className="article-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close-modal-btn"
              onClick={() => setActiveArticle(null)}
            >
              <FiX />
            </button>

            <div className="modal-header-image">
              <img
                src={getImageUrl(activeArticle.image)}
                alt={activeArticle.title}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src =
                    "https://images.pexels.com/photos/6332594/pexels-photo-6332594.jpeg";
                }}
              />
              <div className="modal-header-overlay">
                <span className="cat-pill-modal">{activeArticle.category}</span>
                <h2>{activeArticle.title}</h2>
              </div>
            </div>

            <div className="modal-body-scroll">
              <div className="modal-author-bar">
                <div className="author-detail">
                  <div className="author-avatar-lg">
                    <FiUser />
                  </div>
                  <div>
                    <h5>{activeArticle.author}</h5>
                    <p>{activeArticle.authorRole}</p>
                  </div>
                </div>

                <div className="modal-meta-info">
                  <span>
                    <FiClock /> {activeArticle.readTime}
                  </span>
                  <span>{activeArticle.date}</span>
                </div>
              </div>

              <div className="article-rendered-text">
                {activeArticle.content.split("\n\n").map((paragraph, index) => {
                  const trimmed = paragraph.trim();
                  if (trimmed.startsWith("### ")) {
                    return <h3 key={index}>{trimmed.replace("### ", "")}</h3>;
                  }
                  if (trimmed.startsWith("#### ")) {
                    return <h4 key={index}>{trimmed.replace("#### ", "")}</h4>;
                  }
                  if (trimmed.startsWith("- ")) {
                    return (
                      <ul key={index}>
                        {trimmed.split("\n").map((line, lIdx) => (
                          <li key={lIdx}>{line.replace("- ", "")}</li>
                        ))}
                      </ul>
                    );
                  }
                  if (trimmed.match(/^\d+\. /)) {
                    return (
                      <ol key={index}>
                        {trimmed.split("\n").map((line, lIdx) => (
                          <li key={lIdx}>{line.replace(/^\d+\. /, "")}</li>
                        ))}
                      </ol>
                    );
                  }
                  return <p key={index}>{trimmed}</p>;
                })}
              </div>

              <div className="modal-article-tags">
                <span className="tags-label">
                  <FiTag /> Tags:
                </span>
                {activeArticle.tags.map((t, i) => (
                  <span key={i} className="modal-tag-chip">
                    #{t}
                  </span>
                ))}
              </div>

              <div className="modal-actions-bar">
                <button
                  className="like-article-btn"
                  onClick={() => handleLike(activeArticle.id)}
                >
                  <FiThumbsUp /> Like ({likes[activeArticle.id] || 12})
                </button>

                <button
                  className="share-article-btn"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    toast.success("Link copied to clipboard!");
                  }}
                >
                  <FiShare2 /> Share Article
                </button>

                <button
                  className="close-reading-btn"
                  onClick={() => setActiveArticle(null)}
                >
                  Close Article
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Blog;