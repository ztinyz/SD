package com.andrei.demo.service;

import com.andrei.demo.exception.DuplicateEmailException;
import com.andrei.demo.exception.InvalidRelationshipException;
import com.andrei.demo.exception.RelatedEntitiesMissingException;
import com.andrei.demo.exception.ResourceNotFoundException;
import com.andrei.demo.model.machinery.Machinery;
import com.andrei.demo.model.meeting.Meeting;
import com.andrei.demo.model.person.Person;
import com.andrei.demo.model.person.PersonCreateDTO;
import com.andrei.demo.model.person.PersonPatchDTO;
import com.andrei.demo.model.person.PersonType;
import com.andrei.demo.model.person.PersonUpdateDTO;
import com.andrei.demo.repository.MachineryRepository;
import com.andrei.demo.repository.MeetingRepository;
import com.andrei.demo.repository.PersonRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
public class PersonService {
    private final PersonRepository personRepository;
    private final MachineryRepository machineryRepository;
    private final MeetingRepository meetingRepository;

    public List<Person> getPeople() {
        return personRepository.findAll();
    }

    public Person addPerson(PersonCreateDTO personDTO) {
        String email = personDTO.getEmail().trim();
        assertEmailAvailable(email, null);

        Person person = new Person();
        person.setName(personDTO.getName());
        person.setAge(personDTO.getAge());
        person.setEmail(email);
        person.setPassword(personDTO.getPassword());
        person.setType(personDTO.getType());

        return personRepository.save(person);
    }

    public Person updatePerson(UUID uuid, PersonUpdateDTO dto) {
        Person existingPerson = personRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Person", uuid));

        String newEmail = dto.getEmail().trim();
        if (!newEmail.equalsIgnoreCase(existingPerson.getEmail())) {
            assertEmailAvailable(newEmail, uuid);
        }

        assertPersonTypeChangeAllowed(existingPerson, dto.getType());

        existingPerson.setName(dto.getName());
        existingPerson.setAge(dto.getAge());
        existingPerson.setEmail(newEmail);
        existingPerson.setPassword(dto.getPassword());
        existingPerson.setType(dto.getType());

        return personRepository.save(existingPerson);
    }

    public Person patchPerson(UUID uuid, PersonPatchDTO patch) {
        Person existing = personRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Person", uuid));

        if (patch.getEmail() != null) {
            String newEmail = patch.getEmail().trim();
            if (!newEmail.equalsIgnoreCase(existing.getEmail())) {
                assertEmailAvailable(newEmail, uuid);
            }
        }

        PersonType newType = patch.getType() != null ? patch.getType() : existing.getType();
        if (patch.getType() != null) {
            assertPersonTypeChangeAllowed(existing, newType);
        }

        if (patch.getName() != null) {
            existing.setName(patch.getName());
        }
        if (patch.getAge() != null) {
            existing.setAge(patch.getAge());
        }
        if (patch.getEmail() != null) {
            existing.setEmail(patch.getEmail().trim());
        }
        if (patch.getPassword() != null) {
            existing.setPassword(patch.getPassword());
        }
        if (patch.getType() != null) {
            existing.setType(patch.getType());
        }

        return personRepository.save(existing);
    }

    public void deletePerson(UUID uuid) {
        if (!personRepository.existsById(uuid)) {
            throw new ResourceNotFoundException("Person", uuid);
        }
        personRepository.deleteById(uuid);
    }

    public Person getPersonByEmail(String email) {
        return personRepository.findByEmail(email.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Person", email.trim()));
    }

    public Person getPersonById(UUID uuid) {
        return personRepository.findById(uuid)
                .orElseThrow(() -> new ResourceNotFoundException("Person", uuid));
    }

    public Person assignMachinery(UUID personId, List<UUID> machineryIds) {
        Person person = personRepository.findById(personId)
                .orElseThrow(() -> new ResourceNotFoundException("Person", personId));

        if (person.getType() != PersonType.WORKER) {
            throw new InvalidRelationshipException(
                    "Only WORKER users can be linked to machinery. Current type: " + person.getType());
        }

        Set<UUID> requested = new HashSet<>(machineryIds);
        assertAllMachineryIdsExist(requested);

        Set<Machinery> machinerySet = new HashSet<>(machineryRepository.findAllById(requested));
        person.setSupervisedMachinery(machinerySet);
        return personRepository.save(person);
    }

    public Person assignMeetings(UUID personId, List<UUID> meetingIds) {
        Person person = personRepository.findById(personId)
                .orElseThrow(() -> new ResourceNotFoundException("Person", personId));

        if (person.getType() != PersonType.MANAGER) {
            throw new InvalidRelationshipException(
                    "Only MANAGER users can be linked to meetings. Current type: " + person.getType());
        }

        Set<UUID> requested = new HashSet<>(meetingIds);
        assertAllMeetingIdsExist(requested);

        Set<Meeting> meetings = new HashSet<>(meetingRepository.findAllById(requested));
        person.setManagedMeetings(meetings);
        return personRepository.save(person);
    }

    private void assertEmailAvailable(String email, UUID excludePersonId) {
        if (excludePersonId == null) {
            if (personRepository.existsByEmailIgnoreCase(email)) {
                throw new DuplicateEmailException(email);
            }
        } else {
            if (personRepository.existsByEmailIgnoreCaseAndIdNot(email, excludePersonId)) {
                throw new DuplicateEmailException(email);
            }
        }
    }

    private void assertPersonTypeChangeAllowed(Person existing, PersonType newType) {
        if (existing.getType() == newType) {
            return;
        }
        if (newType == PersonType.MANAGER) {
            if (personRepository.countMachineryLinksByPersonId(existing.getId()) > 0) {
                throw new InvalidRelationshipException(
                        "Cannot change role to MANAGER while this person is still linked to machinery " +
                                "(worker-only relationship). Remove machinery links first.");
            }
        }
        if (newType == PersonType.WORKER) {
            if (personRepository.countMeetingLinksByPersonId(existing.getId()) > 0) {
                throw new InvalidRelationshipException(
                        "Cannot change role to WORKER while this person is still linked to meetings " +
                                "(manager-only relationship). Remove meeting links first.");
            }
        }
    }

    private void assertAllMachineryIdsExist(Set<UUID> requestedIds) {
        if (requestedIds.isEmpty()) {
            return;
        }
        Set<UUID> found = machineryRepository.findAllById(requestedIds).stream()
                .map(Machinery::getId)
                .collect(Collectors.toSet());
        List<UUID> missing = requestedIds.stream()
                .filter(id -> !found.contains(id))
                .sorted()
                .toList();
        if (!missing.isEmpty()) {
            throw new RelatedEntitiesMissingException("machinery", missing);
        }
    }

    private void assertAllMeetingIdsExist(Set<UUID> requestedIds) {
        if (requestedIds.isEmpty()) {
            return;
        }
        Set<UUID> found = meetingRepository.findAllById(requestedIds).stream()
                .map(Meeting::getId)
                .collect(Collectors.toSet());
        List<UUID> missing = requestedIds.stream()
                .filter(id -> !found.contains(id))
                .sorted()
                .toList();
        if (!missing.isEmpty()) {
            throw new RelatedEntitiesMissingException("meeting", missing);
        }
    }
}
