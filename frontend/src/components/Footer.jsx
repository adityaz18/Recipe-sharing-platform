import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <span>🍳</span>
            <span className="footer-logo-text">Dishcraft</span>
          </div>
          <p className="footer-tagline">
            Discover, create, and share extraordinary recipes with a community of passionate cooks.
          </p>
        </div>

        <div className="footer-links">
          <div className="footer-col">
            <h4>Explore</h4>
            <Link to="/search">All Recipes</Link>
            <Link to="/search?sortBy=avgRating">Top Rated</Link>
            <Link to="/search?sortBy=viewCount">Most Popular</Link>
            <Link to="/search?isVegan=true">Vegan</Link>
          </div>
          <div className="footer-col">
            <h4>Quick Links</h4>
            <Link to="/">Home</Link>
            <Link to="/create">Add Recipe</Link>
            <Link to="/search?difficulty=Easy">Easy Recipes</Link>
            <Link to="/search?maxTime=30">Under 30 min</Link>
          </div>
          <div className="footer-col">
            <h4>Dietary</h4>
            <Link to="/search?isVegetarian=true">Vegetarian</Link>
            <Link to="/search?isGlutenFree=true">Gluten-Free</Link>
            <Link to="/search?isKeto=true">Keto</Link>
            <Link to="/search?isDairyFree=true">Dairy-Free</Link>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          <p>© {new Date().getFullYear()} Dishcraft. Built with React, Node.js & MongoDB.</p>
        </div>
      </div>
    </footer>
  );
}
