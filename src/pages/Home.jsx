import { useEffect, useState } from "react";
import FeaturedCarousel from "../components/FeaturedCarousel";
import "./Home.css";
import { getAllBikes } from "../services/bikeService";

const Home = () => {
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBikes = async () => {
      try {
        const data = await getAllBikes();
        setBikes(data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchBikes();
  }, []);

  if (loading) {
    return <h2 className="loading">Loading bikes...</h2>;
  }

  return (
    <div className="home-container">

      {/* HERO */}
      <section className="hero">
        <h1>Ride Beyond</h1>
        <p>Find the best bikes at the best price</p>
        <button onClick={() => window.location.href="/bikes"}>
          Explore Bikes
        </button>
      </section>

      {/* FEATURED */}
      <section className="featured-section">
        <h2>Featured Bikes</h2>
        <FeaturedCarousel bikes={bikes} />
      </section>

    </div>
  );
};

export default Home;