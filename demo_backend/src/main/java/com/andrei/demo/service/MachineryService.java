package com.andrei.demo.service;

import com.andrei.demo.exception.DeletionBlockedException;
import com.andrei.demo.exception.ResourceNotFoundException;
import com.andrei.demo.model.machinery.Machinery;
import com.andrei.demo.model.machinery.MachineryCreateDTO;
import com.andrei.demo.model.machinery.MachineryPatchDTO;
import com.andrei.demo.repository.MachineryRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@AllArgsConstructor
public class MachineryService {
    private final MachineryRepository machineryRepository;

    public List<Machinery> getMachinery() {
        return machineryRepository.findAll();
    }

    public Machinery addMachinery(MachineryCreateDTO machineryDTO) {
        Machinery machinery = new Machinery();
        machinery.setType(machineryDTO.getType());
        machinery.setBrand(machineryDTO.getBrand());
        machinery.setModel(machineryDTO.getModel());
        machinery.setOutput(machineryDTO.getOutput());
        return machineryRepository.save(machinery);
    }

    public Machinery updateMachinery(UUID uuid, Machinery machinery) {
        Machinery existingMachinery = machineryRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Machinery", uuid));

        existingMachinery.setType(machinery.getType());
        existingMachinery.setBrand(machinery.getBrand());
        existingMachinery.setModel(machinery.getModel());
        existingMachinery.setOutput(machinery.getOutput());

        return machineryRepository.save(existingMachinery);
    }

    public Machinery patchMachinery(UUID uuid, MachineryPatchDTO patch) {
        Machinery existing = machineryRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Machinery", uuid));

        if (patch.getType() != null) {
            existing.setType(patch.getType());
        }
        if (patch.getBrand() != null) {
            existing.setBrand(patch.getBrand());
        }
        if (patch.getModel() != null) {
            existing.setModel(patch.getModel());
        }
        if (patch.getOutput() != null) {
            existing.setOutput(patch.getOutput());
        }

        return machineryRepository.save(existing);
    }

    public Machinery updateMachinery2(UUID uuid, Machinery machinery) {
        return updateMachinery(uuid, machinery);
    }

    public void deleteMachinery(UUID uuid) {
        if (!machineryRepository.existsById(uuid)) {
            throw new ResourceNotFoundException("Machinery", uuid);
        }
        long assignments = machineryRepository.countPersonAssignmentsByMachineryId(uuid);
        if (assignments > 0) {
            throw new DeletionBlockedException(
                    "MACHINERY_IN_USE",
                    "Cannot delete this machinery: it is still assigned to one or more people. "
                            + "Remove those assignments in Connections first."
            );
        }
        machineryRepository.deleteById(uuid);
    }

    public Machinery getMachineryByType(String type) {
        return machineryRepository.findByType(type)
                .orElseThrow(() -> new ResourceNotFoundException("Machinery", "type:" + type));
    }

    public Machinery getMachineryById(UUID uuid) {
        return machineryRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Machinery", uuid));
    }
}
