package com.autoverse.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.autoverse.dto.CartRequest;
import com.autoverse.dto.CartResponse;
import com.autoverse.entity.Bike;
import com.autoverse.entity.Cart;
import com.autoverse.entity.User;
import com.autoverse.repository.BikeRepository;
import com.autoverse.repository.CartRepository;
import com.autoverse.repository.UserRepository;

@Service
@Transactional
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final BikeRepository bikeRepository;

    public CartServiceImpl(
            CartRepository cartRepository,
            UserRepository userRepository,
            BikeRepository bikeRepository) {

        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.bikeRepository = bikeRepository;
    }

    @Override
    public CartResponse addToCart(CartRequest request) {

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Bike bike = bikeRepository.findById(request.getBikeId())
                .orElseThrow(() -> new RuntimeException("Bike not found"));

        Cart cart = cartRepository
                .findByUser_IdAndBike_Id(user.getId(), bike.getId())
                .orElse(null);

        if (cart == null) {
            cart = new Cart();
            cart.setUser(user);
            cart.setBike(bike);
            cart.setQuantity(request.getQuantity());
        } else {
            cart.setQuantity(cart.getQuantity() + request.getQuantity());
        }

        cartRepository.save(cart);

        return map(cart);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CartResponse> getUserCart(Long userId) {

        return cartRepository.findByUser_Id(userId)
                .stream()
                .map(this::map)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public long getCartCount(Long userId) {

        return cartRepository.countByUser_Id(userId);
    }

    @Override
    public CartResponse updateQuantity(Long cartId, Integer quantity) {

        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        cart.setQuantity(quantity);

        cartRepository.save(cart);

        return map(cart);
    }

    @Override
    public void removeItem(Long cartId) {

        cartRepository.deleteById(cartId);
    }

    @Override
    public void clearCart(Long userId) {

        cartRepository.deleteByUser_Id(userId);
    }

    private CartResponse map(Cart cart) {

        CartResponse response = new CartResponse();

        response.setCartId(cart.getId());

        response.setBikeId(cart.getBike().getId());

        response.setBikeName(cart.getBike().getName());

        response.setBrand(cart.getBike().getBrand());

        response.setPrice(cart.getBike().getPrice());

        response.setImageUrl(cart.getBike().getImageUrl());

        response.setQuantity(cart.getQuantity());

        response.setSubtotal(
                cart.getBike().getPrice() * cart.getQuantity());

        return response;
    }
}