package com.autoverse.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.autoverse.dto.DealerDTO;
import com.autoverse.entity.Dealer;
import com.autoverse.repository.DealerRepository;

@Service
public class DealerServiceImpl implements DealerService {

    @Autowired
    private DealerRepository repo;

    @Override
    public DealerDTO login(String name, String password) {

        Dealer dealer = repo.findByName(name)
                .orElseThrow(() -> new RuntimeException("Dealer not found"));

        if (!dealer.getPassword().equals(password)) {
            throw new RuntimeException("Invalid credentials");
        }

        return new DealerDTO(
                dealer.getId(),
                dealer.getName(),
                "DEALER"
        );
    }

    @Override
    public List<Dealer> getAllDealers() {
        return repo.findAll();
    }

    @Override
    public void deleteDealer(Long id) {
        repo.deleteById(id);
    }

    @Override
    public long getDealerCount() {
        return repo.count();
    }
}