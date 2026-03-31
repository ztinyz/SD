package com.andrei.demo.controller;

import com.andrei.demo.model.machinery.Machinery;
import com.andrei.demo.model.machinery.MachineryCreateDTO;
import com.andrei.demo.model.machinery.MachineryPatchDTO;
import com.andrei.demo.service.MachineryService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;


@RestController
@AllArgsConstructor
@CrossOrigin
public class MachineryController {
    private final MachineryService machineryService;

    @GetMapping("/machinery")
    public List<Machinery> getMachinery() {
        return machineryService.getMachinery();
    }

    @GetMapping("/machinery/{uuid}")
    public Machinery getMachineryById(@PathVariable UUID uuid) {
        return machineryService.getMachineryById(uuid);
    }

    @PostMapping("/machinery")
    public Machinery addMachinery(
            @Valid @RequestBody MachineryCreateDTO machineryDTO
    ) {
        return machineryService.addMachinery(machineryDTO);
    }

    @PutMapping("/machinery/{uuid}")
    public Machinery updateMachinery(@PathVariable UUID uuid,
                               @RequestBody Machinery machinery) {
        return machineryService.updateMachinery(uuid, machinery);
    }

    @PatchMapping("/machinery/{uuid}")
    public Machinery patchMachinery(@PathVariable UUID uuid,
                                    @RequestBody MachineryPatchDTO patch) {
        return machineryService.patchMachinery(uuid, patch);
    }

    @DeleteMapping("/machinery/{uuid}")
    public void deleteMachinery(@PathVariable UUID uuid) {
        machineryService.deleteMachinery(uuid);
    }

}
