package com.andrei.demo.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

/**
 * One or more referenced entity IDs do not exist (e.g. machinery or meeting IDs in an assignment).
 */
@Getter
public class RelatedEntitiesMissingException extends DomainException {

    private final String relatedType;
    private final List<UUID> missingIds;

    public RelatedEntitiesMissingException(String relatedType, List<UUID> missingIds) {
        super(
                HttpStatus.BAD_REQUEST,
                "RELATED_ENTITIES_MISSING",
                "Unknown or invalid " + relatedType + " id(s): " + missingIds
        );
        this.relatedType = relatedType;
        this.missingIds = Collections.unmodifiableList(new ArrayList<>(missingIds));
    }
}
