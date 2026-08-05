import "../styles/Bikes.css";
import { Link } from "react-router-dom";
import "./styles/theme.css";

const categories = [
  {
    id: 1,
    name: "Sports Bikes",
    routeParam: "sports",
    image:
      "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c8",
  },
  {
    id: 2,
    name: "Cruiser Bikes",
    routeParam: "cruiser",
    image:
      "https://images.unsplash.com/photo-1558981403-c5f9891b6b4d",
  },
  {
    id: 3,
    name: "Electric Bikes",
    routeParam: "electric",
    image:
      "https://images.unsplash.com/photo-1619767886558-efdc259cde1a",
  },
  {
    id: 4,
    name: "Adventure Bikes",
    routeParam: "adventure",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70",
  },
];

const Bikes = () => {
  return (
    <div className="bikes-page">
      <h1>Choose Bike Category</h1>

      <div className="category-grid">
        {categories.map((cat) => (
          <Link to={`/bikes/${cat.routeParam}`} className="category-card" key={cat.id}>
            <img src={cat.image} alt={cat.name} />
            <div className="category-overlay">
              <h3>{cat.name}</h3>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Bikes;
