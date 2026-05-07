/*
 * Copyright 2002-2024 the original author or authors.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
package org.springframework.samples.petclinic.web;

import java.util.Locale;

import org.springframework.format.Formatter;
import org.springframework.samples.petclinic.model.Gender;
import org.springframework.stereotype.Component;

/**
 * Instructs Spring MVC on how to parse and print elements of type {@link Gender}.
 * Converts an empty or null string to {@code null} (field is optional).
 *
 * @see org.springframework.samples.petclinic.web.PetTypeFormatter
 */
@Component
public class GenderFormatter implements Formatter<Gender> {

    @Override
    public Gender parse(String text, Locale locale) {
        if (text == null || text.isBlank()) {
            return null;
        }
        return Gender.valueOf(text.toUpperCase());
    }

    @Override
    public String print(Gender gender, Locale locale) {
        return (gender == null) ? "" : gender.name();
    }

}
