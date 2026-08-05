package com.autoverse.service;

import java.util.List;

import com.autoverse.dto.DealerDTO;
import com.autoverse.entity.Dealer;

public interface DealerService {

    DealerDTO login(String name, String password);

    List<Dealer> getAllDealers();

    void deleteDealer(Long id);

    long getDealerCount();
}