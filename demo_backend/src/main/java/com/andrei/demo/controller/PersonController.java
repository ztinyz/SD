package com.andrei.demo.controller;

import com.andrei.demo.model.person.Person;
import com.andrei.demo.model.person.PersonCreateDTO;
import com.andrei.demo.model.person.PersonPatchDTO;
import com.andrei.demo.model.person.PersonUpdateDTO;
import com.andrei.demo.service.PersonService;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;


@RestController
@AllArgsConstructor
@CrossOrigin
public class PersonController {
    private final PersonService personService;

    @GetMapping("/person")
    public List<Person> getPeople() {
        return personService.getPeople();
    }

    @GetMapping("/person/{uuid}")
    public Person getPersonById(@PathVariable UUID uuid) {
        return personService.getPersonById(uuid);
    }

    @GetMapping("/person/email/{email}")
    public Person getPersonByEmail(@PathVariable String email) {
        return personService.getPersonByEmail(email);
    }

    @PostMapping("/person")
    public Person addPerson(
            @Valid @RequestBody PersonCreateDTO personDTO
    ) {
        return personService.addPerson(personDTO);
    }

    @PutMapping("/person/{uuid}")
    public Person updatePerson(
            @PathVariable UUID uuid,
            @Valid @RequestBody PersonUpdateDTO personDTO) {
        return personService.updatePerson(uuid, personDTO);
    }

    @PatchMapping("/person/{uuid}")
    public Person patchPerson(
            @PathVariable UUID uuid,
            @Valid @RequestBody PersonPatchDTO patch) {
        return personService.patchPerson(uuid, patch);
    }

    @DeleteMapping("/person/{uuid}")
    public void deletePerson(@PathVariable UUID uuid) {
        personService.deletePerson(uuid);
    }

    @PutMapping("/person/{uuid}/machinery")
    public Person assignMachineryToPerson(@PathVariable UUID uuid,
                                          @RequestBody List<UUID> machineryIds) {
        return personService.assignMachinery(uuid, machineryIds);
    }

    @PutMapping("/person/{uuid}/meetings")
    public Person assignMeetingsToPerson(@PathVariable UUID uuid,
                                         @RequestBody List<UUID> meetingIds) {
        return personService.assignMeetings(uuid, meetingIds);
    }

}
