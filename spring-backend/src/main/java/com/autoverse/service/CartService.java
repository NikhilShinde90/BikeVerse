package com.autoverse.service;

import java.util.List;

import com.autoverse.dto.CartRequest;
import com.autoverse.dto.CartResponse;

public interface CartService {

    CartResponse addToCart(CartRequest request);

    List<CartResponse> getUserCart(Long userId);

    long getCartCount(Long userId);

    CartResponse updateQuantity(Long cartId, Integer quantity);

    void removeItem(Long cartId);

    void clearCart(Long userId);
}	