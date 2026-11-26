import React, { useEffect, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import API from '../../../api/axios';
import { addToCart } from '../cart/cartslice';
import NotificationBell from '../../Notifications/NotificationBell';
import './home.css';

const HERO_SLIDES = [
  {
    image: '/images/hero/slide1.jpg',
    fallback:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1350&q=80',
    badge: 'M. SALEEM FOOD SPECIAL',
    title: 'Discover Good Food Everyday',
    subtitle: 'Zinger Burgers, Club Sandwiches, Loaded Fries & Pizza',
  },
  {
    image: '/images/hero/slide2.jpg',
    fallback:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1350&q=80',
    badge: 'PAK PESHAWARI CHAAT & ZIPPI NOODLES',
    title: 'Freshly Prepared Campus Favorites',
    subtitle: 'Katori Chaat, Pani Puri, Gappa Ghotala & Zippi Fun Noodles',
  },
  {
    image: '/images/hero/slide3.jpg',
    fallback:
      'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=1350&q=80',
    badge: 'M. SALEEM JUICE BAR',
    title: 'Chilled Shakes & Fresh Seasonal Juices',
    subtitle: 'Order Online with Easypaisa/JazzCash or Counter Cash Receipt',
  },
];

const FEATURED_CATEGORIES = [
  {
    name: 'Burgers & Sandwiches',
    image: '/images/categories/fastfood.jpg',
    fallback:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=500&q=80',
  },
  {
    name: 'Pizza & Fries',
    image: '/images/categories/pizza.jpg',
    fallback:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80',
  },
  {
    name: 'Chaat & Snacks',
    image: '/images/categories/chaat.jpg',
    fallback:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=500&q=80',
  },
  {
    name: 'Shakes & Juices',
    image: '/images/categories/shakes.jpg',
    fallback:
      'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=500&q=80',
  },
];

const CATEGORIES = [
  'All',
  'Burgers & Sandwiches',
  'Pizza & Fries',
  'Chaat & Snacks',
  'Zippi Fun Noodles',
  'Shakes & Juices',
];

const FALLBACK_DISHES = [
  {
    _id: 'fb-1',
    name: 'Zinger Burger (Half / With Fries & Coleslaw)',
    category: 'Burgers & Sandwiches',
    description: 'Crispy fried chicken fillet served with golden fries and creamy coleslaw.',
    price: 450,
    isOnSale: true,
    salePrice: 400,
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80',
  },
  {
    _id: 'fb-2',
    name: 'Beef Burger (With Fries & Coleslaw)',
    category: 'Burgers & Sandwiches',
    description: 'Juicy grilled beef patty with fresh toppings, fries, and coleslaw.',
    price: 400,
    isOnSale: false,
    image:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=700&q=80',
  },
  {
    _id: 'fb-3',
    name: 'Pizza (Small)',
    category: 'Pizza & Fries',
    description: 'Freshly baked small pizza with savory sauce, cheese, and toppings.',
    price: 400,
    isOnSale: false,
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=700&q=80',
  },
  {
    _id: 'fb-4',
    name: 'Chicken Loaded Fries',
    category: 'Pizza & Fries',
    description: 'Crispy fries topped with seasoned chicken chunks and rich sauces.',
    price: 350,
    isOnSale: false,
    image:
      'https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=700&q=80',
  },
  {
    _id: 'fb-5',
    name: 'Katori Chaat',
    category: 'Chaat & Snacks',
    description: 'Crispy edible katori basket filled with spiced chaat, yogurt, and chutneys.',
    price: 300,
    isOnSale: false,
    image:
      'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=700&q=80',
  },
  {
    _id: 'fb-6',
    name: 'Zippi Fun Noodles - Chat Patta',
    category: 'Zippi Fun Noodles',
    description: 'Zesty chat patta flavored noodles cooked with vibrant veggies and spices.',
    price: 250,
    isOnSale: false,
    image:
      'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=700&q=80',
  },
  {
    _id: 'fb-7',
    name: 'Oreo Shake',
    category: 'Shakes & Juices',
    description: 'Creamy shake blended with crushed chocolate sandwich cookies.',
    price: 250,
    isOnSale: false,
    image:
      'https://images.unsplash.com/photo-1577805947697-89e18249d767?auto=format&fit=crop&w=700&q=80',
  },
  {
    _id: 'fb-8',
    name: 'Fresh Falsa Juice',
    category: 'Shakes & Juices',
    description: 'Tangy, cooling falsa juice served chilled.',
    price: 180,
    isOnSale: false,
    image:
      'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=700&q=80',
  },
];

function Home() {
  const history = useHistory();
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);

  const [foods, setFoods] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [slideIndex, setSlideIndex] = useState(0);
  const [addedNotice, setAddedNotice] = useState('');

  const student = JSON.parse(localStorage.getItem('msf_user') || 'null');

  useEffect(() => {
    if (!student || student.role !== 'student') {
      history.push('/login');
      return;
    }
    API.get('/foods')
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setFoods(res.data);
        } else {
          setFoods(FALLBACK_DISHES);
        }
      })
      .catch(() => setFoods(FALLBACK_DISHES));
  }, [history]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7500);
    return () => clearInterval(timer);
  }, []);

  const handleAdd = (item) => {
    const effectivePrice = item.isOnSale && item.salePrice ? item.salePrice : item.price;
    dispatch(addToCart({ ...item, effectivePrice }));
    setAddedNotice(`${item.name} added to cart!`);
    setTimeout(() => setAddedNotice(''), 1800);
  };

  const handleLogout = () => {
    localStorage.removeItem('msf_token');
    localStorage.removeItem('msf_user');
    history.push('/login');
  };

  const saleItems = foods.filter((item) => item.isOnSale);
  const filteredFoods =
    selectedCategory === 'All' ? foods : foods.filter((item) => item.category === selectedCategory);
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="canteen-page">
      <nav className="canteen-nav">
        <Link
          to="/home"
          className="canteen-brand-link"
          onClick={() => setSelectedCategory('All')}
        >
          <img
            src="/images/logo.jpg"
            alt="M. Saleem Food Logo"
            className="nav-brand-logo"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src =
                'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="%23F6D400"/><text x="50" y="64" font-size="46" font-weight="900" font-family="Arial" text-anchor="middle" fill="%23D10A11">S</text></svg>';
            }}
          />
          <h2>M. Saleem Food</h2>
        </Link>

        <div className="nav-actions">
          <NotificationBell role="student" />
          <Link to="/profile" className="nav-btn">
            My Profile
          </Link>
          <Link to="/cart" className="nav-btn cart-btn">
            Cart ({totalCount})
          </Link>
          <button type="button" className="nav-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* 1. Smooth Horizontal Food Slider */}
      <div className="hero-slider-wrap">
        <div className="hero-slider">
          <div
            className="hero-slider-track"
            style={{ transform: `translateX(-${slideIndex * 100}%)` }}
          >
            {HERO_SLIDES.map((slide, idx) => (
              <div key={idx} className="hero-slide-item">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="hero-slide-img"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = slide.fallback;
                  }}
                />
                <div className="hero-slide-overlay">
                  <span className="hero-slide-badge">{slide.badge}</span>
                  <h1>{slide.title}</h1>
                  <p className="hero-slide-sub">{slide.subtitle}</p>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="slider-arrow prev"
            aria-label="Previous slide"
            onClick={() =>
              setSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
            }
          >
            ‹
          </button>
          <button
            type="button"
            className="slider-arrow next"
            aria-label="Next slide"
            onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
          >
            ›
          </button>

          <div className="slider-dots">
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`slider-dot ${idx === slideIndex ? 'active' : ''}`}
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setSlideIndex(idx)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 2. Yellowish Doodle Background + Categories Showcase */}
      <section className="doodle-section">
        <div className="doodle-inner">
          <h3 className="categories-title">Categories</h3>
          <div className="featured-categories-grid">
            {FEATURED_CATEGORIES.map((cat) => (
              <div
                key={cat.name}
                className="featured-cat-card"
                onClick={() => setSelectedCategory(cat.name)}
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="featured-cat-img"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = cat.fallback;
                  }}
                />
                <div className="featured-cat-name">{cat.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Sale Banner & Menu */}
      <div className="canteen-body">
        {addedNotice && <div className="auth-success">{addedNotice}</div>}

        {saleItems.length > 0 && (
          <div className="sale-banner-section">
            <div className="sale-banner-header">
              <div>
                <span className="sale-tag">LIMITED CANTEEN SALE</span>
                <h3 style={{ margin: '8px 0 0', fontWeight: 800 }}>Today’s Special Sale Items</h3>
              </div>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                {saleItems.length} item(s) on discount right now
              </span>
            </div>

            <div className="dish-grid">
              {saleItems.map((item) => (
                <div key={item._id} className="dish-card">
                  <img src={item.image} alt={item.name} className="dish-img" />
                  <div className="dish-content">
                    <span className="sale-tag">ON SALE</span>
                    <div className="dish-title">{item.name}</div>
                    {item.description && (
                      <p
                        style={{
                          fontSize: '0.84rem',
                          color: 'var(--msf-muted)',
                          margin: '0 0 10px',
                        }}
                      >
                        {item.description}
                      </p>
                    )}
                    <div className="price-row">
                      <span className="price-now">Rs. {item.salePrice || item.price}</span>
                      <span className="price-old">Rs. {item.price}</span>
                    </div>
                    <button
                      type="button"
                      className="btn-add-cart"
                      onClick={() => handleAdd(item)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="category-bar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`cat-chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <h3 style={{ color: 'var(--msf-red)', fontWeight: 800, marginBottom: '16px' }}>
          {selectedCategory === 'All' ? 'All M. Saleem Food Dishes' : selectedCategory}
        </h3>

        {filteredFoods.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '24px',
              borderRadius: '16px',
              background: 'rgba(255, 252, 232, 0.85)',
              color: 'var(--msf-muted)',
              fontWeight: 700,
            }}
          >
            No dishes in this category yet.
          </div>
        ) : (
          <div className="dish-grid">
            {filteredFoods.map((item) => {
              const activePrice = item.isOnSale && item.salePrice ? item.salePrice : item.price;
              return (
                <div key={item._id} className="dish-card">
                  <img src={item.image} alt={item.name} className="dish-img" />
                  <div className="dish-content">
                    <div className="dish-cat">{item.category}</div>
                    <div className="dish-title">{item.name}</div>
                    {item.description && (
                      <p
                        style={{
                          fontSize: '0.84rem',
                          color: 'var(--msf-muted)',
                          margin: '0 0 10px',
                        }}
                      >
                        {item.description}
                      </p>
                    )}
                    <div className="price-row">
                      <span className="price-now">Rs. {activePrice}</span>
                      {item.isOnSale && <span className="price-old">Rs. {item.price}</span>}
                    </div>
                    <button
                      type="button"
                      className="btn-add-cart"
                      onClick={() => handleAdd(item)}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Footer */}
      <footer className="canteen-footer">
        <div className="footer-grid">
          <div className="footer-col">
            <h4>M. Saleem Food</h4>
            <ul>
              <li>Campus Canteen & Food Court</li>
              <li>Fresh • Tasty • Always</li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Pages</h4>
            <ul>
              <li>
                <Link to="/home">Home</Link>
              </li>
              <li>
                <Link to="/cart">Cart</Link>
              </li>
              <li>
                <Link to="/profile">Profile</Link>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Stalls & Categories</h4>
            <ul>
              <li>Burgers & Sandwiches</li>
              <li>Pizza & Fries</li>
              <li>Chaat & Snacks</li>
              <li>Zippi Fun Noodles & Shakes/Juices</li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Payments</h4>
            <ul>
              <li>Cash at Counter Receipt</li>
              <li>Easypaisa</li>
              <li>JazzCash</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">M. Saleem Food • Campus Dining Portal</div>
      </footer>
    </div>
  );
}

export default Home;