import React, { useState } from 'react'

// initialObj -> inicializa form y expone su edición y restablecimiento -> consumidor de useForm
export const useForm = (initialObj = {}) => {
    const [form, setForm] = useState(initialObj)

    // target.name y target.value -> actualiza solo el campo indicado de currentForm -> estado form
    const changed = ({ target }) => {
        const { name, value } = target

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value
        }))
    }

    return {
        form,
        changed,
        setForm,
        reset: () => setForm(initialObj)
    }
}
