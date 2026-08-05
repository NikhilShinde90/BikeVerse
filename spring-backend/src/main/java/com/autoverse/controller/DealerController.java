package com.autoverse.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.autoverse.dto.DealerDTO;
import com.autoverse.dto.DealerLoginRequest;
import com.autoverse.entity.Dealer;
import com.autoverse.service.DealerService;

@RestController
@RequestMapping("/dealer")
@CrossOrigin(origins = "http://localhost:5173")
public class DealerController {

    private final DealerService dealerService;

    public DealerController(DealerService dealerService) {
        this.dealerService = dealerService;
    }

    @PostMapping("/login")
    public ResponseEntity<DealerDTO> login(
            @RequestBody DealerLoginRequest request
    ) {
        return ResponseEntity.ok(
                dealerService.login(
                        request.getName(),
                        request.getPassword()
                )
        );
    }

    @GetMapping("/all")
    public List<Dealer> getAllDealers() {
        return dealerService.getAllDealers();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteDealer(@PathVariable Long id) {
        dealerService.deleteDealer(id);
        return ResponseEntity.ok("Dealer deleted");
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getDealerCount() {
        return ResponseEntity.ok(dealerService.getDealerCount());
    }
}