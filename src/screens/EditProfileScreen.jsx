import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  StatusBar,
  Switch,
  ActivityIndicator,
} from 'react-native'
import { useDispatch, useSelector } from 'react-redux'
import { updateUserProfileThunk } from '../store/profileSlice'
import { selectProfile } from '../store/store'

const EditProfileScreen = ({ navigation, route }) => {
  const { userProfile, section = 'basic' } = route.params || {}
  const dispatch = useDispatch()
  const { updating: saving } = useSelector(selectProfile)

  const [formData, setFormData] = useState({})
  const [errors, setErrors] = useState({})

  useEffect(() => {
    initializeFormData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile, section])

  const initializeFormData = () => {
    if (!userProfile?.profile) return
    const profile = userProfile.profile

    switch (section) {
      case 'basic':
        setFormData({
          firstName: profile.firstName || '',
          lastName: profile.lastName || '',
          phone: profile.phone || '',
          location: profile.location || '',
        })
        break

      case 'about':
        setFormData({
          bio: profile.bio || '',
          location: profile.location || '',
        })
        break

      case 'experience':
        setFormData({
          experience: profile.experience || [],
        })
        break

      case 'skills':
        setFormData({
          skills: profile.skills || [],
          skillInput: '',
        })
        break

      case 'education':
        setFormData({
          education: profile.education || [],
        })
        break

      case 'preferences':
        setFormData({
          preferences: {
            jobTypes: profile.preferences?.jobTypes || [],
            salaryRange: profile.preferences?.salaryRange || { min: 0, max: 0 },
            locations: profile.preferences?.locations || [],
            remoteWork: profile.preferences?.remoteWork || false,
          },
        })
        break

      case 'company':
        setFormData({
          position: profile.position || '',
          company: {
            name: profile.company?.name || '',
            website: profile.company?.website || '',
            industry: profile.company?.industry || '',
            size: profile.company?.size || '',
            location: profile.company?.location || '',
            description: profile.company?.description || '',
          },
        })
        break

      case 'agency':
        setFormData({
          agency: {
            name: profile.agency?.name || '',
            website: profile.agency?.website || '',
            location: profile.agency?.location || '',
            description: profile.agency?.description || '',
            specializations: profile.agency?.specializations || [],
          },
        })
        break

      default:
        setFormData(profile)
    }
  }

  const updateFormData = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const updateNestedFormData = (parent, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [parent]: {
        ...(prev[parent] || {}),
        [field]: value,
      },
    }))
  }

  // Skills
  const addSkill = () => {
    const skill = formData.skillInput?.trim()
    if (skill && !(formData.skills || []).includes(skill)) {
      setFormData((prev) => ({
        ...prev,
        skills: [...(prev.skills || []), skill],
        skillInput: '',
      }))
    }
  }

  const removeSkill = (index) => {
    setFormData((prev) => ({
      ...prev,
      skills: (prev.skills || []).filter((_, i) => i !== index),
    }))
  }

  // Experience
  const addExperience = () => {
    const newExperience = {
      id: Date.now().toString(),
      title: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
    }
    setFormData((prev) => ({
      ...prev,
      experience: [...(prev.experience || []), newExperience],
    }))
  }

  const updateExperience = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      experience: (prev.experience || []).map((exp, i) =>
        i === index ? { ...exp, [field]: value } : exp
      ),
    }))
  }

  const removeExperience = (index) => {
    setFormData((prev) => ({
      ...prev,
      experience: (prev.experience || []).filter((_, i) => i !== index),
    }))
  }

  // Education
  const addEducation = () => {
    const newEducation = {
      id: Date.now().toString(),
      institution: '',
      degree: '',
      field: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
    }
    setFormData((prev) => ({
      ...prev,
      education: [...(prev.education || []), newEducation],
    }))
  }

  const updateEducation = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      education: (prev.education || []).map((edu, i) =>
        i === index ? { ...edu, [field]: value } : edu
      ),
    }))
  }

  const removeEducation = (index) => {
    setFormData((prev) => ({
      ...prev,
      education: (prev.education || []).filter((_, i) => i !== index),
    }))
  }

  // Preferences
  const toggleJobType = (jobType) => {
    setFormData((prev) => {
      const current = prev.preferences?.jobTypes || []
      const next = current.includes(jobType)
        ? current.filter((t) => t !== jobType)
        : [...current, jobType]
      return {
        ...prev,
        preferences: {
          ...(prev.preferences || { salaryRange: { min: 0, max: 0 }, locations: [], remoteWork: false }),
          jobTypes: next,
        },
      }
    })
  }

  // Validation
  const validateBasicInfo = () => {
    const e = {}
    if (!formData.firstName?.trim()) e.firstName = 'First name is required'
    if (!formData.lastName?.trim()) e.lastName = 'Last name is required'
    if (formData.phone && !/^\+?[\d\s\-$$$$]+$/.test(formData.phone)) e.phone = 'Please enter a valid phone number'
    return e
  }

  const validateCompanyInfo = () => {
    const e = {}
    if (!formData.position?.trim()) e.position = 'Position is required'
    if (!formData.company?.name?.trim()) e.companyName = 'Company name is required'
    if (!formData.company?.industry?.trim()) e.companyIndustry = 'Industry is required'
    if (formData.company?.website && !/^https?:\/\/.+/.test(formData.company.website))
      e.companyWebsite = 'Please enter a valid website URL (http:// or https://)'
    return e
  }

  const validateAgencyInfo = () => {
    const e = {}
    if (!formData.agency?.name?.trim()) e.agencyName = 'Agency name is required'
    if (formData.agency?.website && !/^https?:\/\/.+/.test(formData.agency.website))
      e.agencyWebsite = 'Please enter a valid website URL (http:// or https://)'
    return e
  }

  const validateExperience = () => {
    const e = {}
    ;(formData.experience || []).forEach((exp, index) => {
      if (!exp.title?.trim()) e[`experience_${index}_title`] = 'Job title is required'
      if (!exp.company?.trim()) e[`experience_${index}_company`] = 'Company is required'
    })
    return e
  }

  const validateEducation = () => {
    const e = {}
    ;(formData.education || []).forEach((edu, index) => {
      if (!edu.institution?.trim()) e[`education_${index}_institution`] = 'Institution is required'
      if (!edu.degree?.trim()) e[`education_${index}_degree`] = 'Degree is required'
    })
    return e
  }

  const validateForm = () => {
    let e = {}
    switch (section) {
      case 'basic':
        e = validateBasicInfo()
        break
      case 'company':
        e = validateCompanyInfo()
        break
      case 'agency':
        e = validateAgencyInfo()
        break
      case 'experience':
        e = validateExperience()
        break
      case 'education':
        e = validateEducation()
        break
      default:
        e = {}
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors below before saving.', [{ text: 'OK' }])
      return
    }

    try {
      const updateData = { ...(userProfile?.profile || {}) }
      Object.keys(formData).forEach((key) => {
        const value = formData[key]
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          updateData[key] = { ...updateData[key], ...value }
        } else {
          updateData[key] = value
        }
      })

      const res = await dispatch(updateUserProfileThunk(updateData))
      if (res?.success) {
        Alert.alert('Success', 'Profile updated successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ])
      } else {
        Alert.alert('Error', res?.error || 'Failed to update profile')
      }
    } catch (err) {
      Alert.alert('Error', 'An unexpected error occurred')
    }
  }

  // Renders
  const renderBasicInfo = () => (
    <View style={styles.formSection}>
      <Text style={styles.sectionTitle}>Basic Information</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>First Name *</Text>
        <TextInput
          style={[styles.textInput, errors.firstName && styles.textInputError]}
          value={formData.firstName}
          onChangeText={(v) => {
            updateFormData('firstName', v)
            if (errors.firstName) setErrors((p) => ({ ...p, firstName: null }))
          }}
          placeholder="Enter your first name"
          placeholderTextColor="#999"
        />
        {!!errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Last Name *</Text>
        <TextInput
          style={[styles.textInput, errors.lastName && styles.textInputError]}
          value={formData.lastName}
          onChangeText={(v) => {
            updateFormData('lastName', v)
            if (errors.lastName) setErrors((p) => ({ ...p, lastName: null }))
          }}
          placeholder="Enter your last name"
          placeholderTextColor="#999"
        />
        {!!errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Phone Number</Text>
        <TextInput
          style={[styles.textInput, errors.phone && styles.textInputError]}
          value={formData.phone}
          onChangeText={(v) => {
            updateFormData('phone', v)
            if (errors.phone) setErrors((p) => ({ ...p, phone: null }))
          }}
          placeholder="Enter your phone number"
          placeholderTextColor="#999"
          keyboardType="phone-pad"
        />
        {!!errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
      </View>

      {userProfile?.userType === 'job_seeker' && (
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Location</Text>
          <TextInput
            style={styles.textInput}
            value={formData.location}
            onChangeText={(v) => updateFormData('location', v)}
            placeholder="Enter your location"
            placeholderTextColor="#999"
          />
        </View>
      )}
    </View>
  )

  const renderAbout = () => (
    <View style={styles.formSection}>
      <Text style={styles.sectionTitle}>About You</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Bio</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          value={formData.bio}
          onChangeText={(v) => updateFormData('bio', v)}
          placeholder="Tell us about yourself, your career goals..."
          placeholderTextColor="#999"
          multiline
          numberOfLines={6}
          textAlignVertical="top"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Location</Text>
        <TextInput
          style={styles.textInput}
          value={formData.location}
          onChangeText={(v) => updateFormData('location', v)}
          placeholder="Enter your preferred location"
          placeholderTextColor="#999"
        />
      </View>
    </View>
  )

  const renderSkills = () => (
    <View style={styles.formSection}>
      <Text style={styles.sectionTitle}>Skills</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Add Skill</Text>
        <View style={styles.skillInputContainer}>
          <TextInput
            style={[styles.textInput, styles.skillInput]}
            value={formData.skillInput}
            onChangeText={(v) => updateFormData('skillInput', v)}
            placeholder="Enter a skill"
            placeholderTextColor="#999"
            onSubmitEditing={addSkill}
          />
          <TouchableOpacity style={styles.addButton} onPress={addSkill}>
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.skillsList}>
        {(formData.skills || []).map((skill, index) => (
          <View key={`${skill}-${index}`} style={styles.skillChip}>
            <Text style={styles.skillText}>{skill}</Text>
            <TouchableOpacity onPress={() => removeSkill(index)}>
              <Text style={styles.removeSkillText}>×</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  )

  const renderExperience = () => (
    <View style={styles.formSection}>
      <Text style={styles.sectionTitle}>Work Experience</Text>

      {(formData.experience || []).map((exp, index) => (
        <View key={exp.id || index} style={styles.experienceItem}>
          <View style={styles.experienceHeader}>
            <Text style={styles.experienceNumber}>Experience {index + 1}</Text>
            <TouchableOpacity onPress={() => removeExperience(index)}>
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Job Title *</Text>
            <TextInput
              style={[
                styles.textInput,
                errors[`experience_${index}_title`] && styles.textInputError,
              ]}
              value={exp.title}
              onChangeText={(v) => updateExperience(index, 'title', v)}
              placeholder="e.g. Software Engineer"
              placeholderTextColor="#999"
            />
            {!!errors[`experience_${index}_title`] && (
              <Text style={styles.errorText}>{errors[`experience_${index}_title`]}</Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Company *</Text>
            <TextInput
              style={[
                styles.textInput,
                errors[`experience_${index}_company`] && styles.textInputError,
              ]}
              value={exp.company}
              onChangeText={(v) => updateExperience(index, 'company', v)}
              placeholder="e.g. Google"
              placeholderTextColor="#999"
            />
            {!!errors[`experience_${index}_company`] && (
              <Text style={styles.errorText}>{errors[`experience_${index}_company`]}</Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Location</Text>
            <TextInput
              style={styles.textInput}
              value={exp.location}
              onChangeText={(v) => updateExperience(index, 'location', v)}
              placeholder="e.g. San Francisco, CA"
              placeholderTextColor="#999"
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputContainer, styles.halfWidth]}>
              <Text style={styles.inputLabel}>Start Date</Text>
              <TextInput
                style={styles.textInput}
                value={exp.startDate}
                onChangeText={(v) => updateExperience(index, 'startDate', v)}
                placeholder="MM/YYYY"
                placeholderTextColor="#999"
              />
            </View>

            <View style={[styles.inputContainer, styles.halfWidth]}>
              <Text style={styles.inputLabel}>End Date</Text>
              <TextInput
                style={styles.textInput}
                value={exp.endDate}
                onChangeText={(v) => updateExperience(index, 'endDate', v)}
                placeholder="MM/YYYY"
                placeholderTextColor="#999"
                editable={!exp.current}
              />
            </View>
          </View>

          <View style={styles.switchContainer}>
            <Text style={styles.inputLabel}>Currently working here</Text>
            <Switch
              value={exp.current}
              onValueChange={(v) => {
                updateExperience(index, 'current', v)
                if (v) updateExperience(index, 'endDate', '')
              }}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              value={exp.description}
              onChangeText={(v) => updateExperience(index, 'description', v)}
              placeholder="Describe your responsibilities and achievements..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.addItemButton} onPress={addExperience}>
        <Text style={styles.addItemButtonText}>+ Add Experience</Text>
      </TouchableOpacity>
    </View>
  )

  const renderEducation = () => (
    <View style={styles.formSection}>
      <Text style={styles.sectionTitle}>Education</Text>

      {(formData.education || []).map((edu, index) => (
        <View key={edu.id || index} style={styles.experienceItem}>
          <View style={styles.experienceHeader}>
            <Text style={styles.experienceNumber}>Education {index + 1}</Text>
            <TouchableOpacity onPress={() => removeEducation(index)}>
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Institution *</Text>
            <TextInput
              style={[
                styles.textInput,
                errors[`education_${index}_institution`] && styles.textInputError,
              ]}
              value={edu.institution}
              onChangeText={(v) => updateEducation(index, 'institution', v)}
              placeholder="e.g. Stanford University"
              placeholderTextColor="#999"
            />
            {!!errors[`education_${index}_institution`] && (
              <Text style={styles.errorText}>{errors[`education_${index}_institution`]}</Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Degree *</Text>
            <TextInput
              style={[
                styles.textInput,
                errors[`education_${index}_degree`] && styles.textInputError,
              ]}
              value={edu.degree}
              onChangeText={(v) => updateEducation(index, 'degree', v)}
              placeholder="e.g. Bachelor's Degree"
              placeholderTextColor="#999"
            />
            {!!errors[`education_${index}_degree`] && (
              <Text style={styles.errorText}>{errors[`education_${index}_degree`]}</Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Field of Study</Text>
            <TextInput
              style={styles.textInput}
              value={edu.field}
              onChangeText={(v) => updateEducation(index, 'field', v)}
              placeholder="e.g. Computer Science"
              placeholderTextColor="#999"
            />
          </View>

          <View className="row" style={styles.row}>
            <View style={[styles.inputContainer, styles.halfWidth]}>
              <Text style={styles.inputLabel}>Start Date</Text>
              <TextInput
                style={styles.textInput}
                value={edu.startDate}
                onChangeText={(v) => updateEducation(index, 'startDate', v)}
                placeholder="MM/YYYY"
                placeholderTextColor="#999"
              />
            </View>
            <View style={[styles.inputContainer, styles.halfWidth]}>
              <Text style={styles.inputLabel}>End Date</Text>
              <TextInput
                style={styles.textInput}
                value={edu.endDate}
                onChangeText={(v) => updateEducation(index, 'endDate', v)}
                placeholder="MM/YYYY"
                placeholderTextColor="#999"
                editable={!edu.current}
              />
            </View>
          </View>

          <View style={styles.switchContainer}>
            <Text style={styles.inputLabel}>Currently studying here</Text>
            <Switch
              value={edu.current}
              onValueChange={(v) => {
                updateEducation(index, 'current', v)
                if (v) updateEducation(index, 'endDate', '')
              }}
            />
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.addItemButton} onPress={addEducation}>
        <Text style={styles.addItemButtonText}>+ Add Education</Text>
      </TouchableOpacity>
    </View>
  )

  const renderPreferences = () => (
    <View style={styles.formSection}>
      <Text style={styles.sectionTitle}>Job Preferences</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Job Types</Text>
        <View style={styles.checkboxContainer}>
          {['full-time', 'part-time', 'contract', 'internship'].map((type) => {
            const selected = formData.preferences?.jobTypes?.includes(type)
            return (
              <TouchableOpacity
                key={type}
                style={[styles.checkbox, selected && styles.checkboxSelected]}
                onPress={() => toggleJobType(type)}
              >
                <Text style={[styles.checkboxText, selected && styles.checkboxTextSelected]}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Salary Range (USD)</Text>
        <View style={styles.row}>
          <View style={[styles.inputContainer, styles.halfWidth]}>
            <Text style={styles.subLabel}>Minimum</Text>
            <TextInput
              style={styles.textInput}
              value={formData.preferences?.salaryRange?.min?.toString() || '0'}
              onChangeText={(v) =>
                updateNestedFormData('preferences', 'salaryRange', {
                  ...(formData.preferences?.salaryRange || { min: 0, max: 0 }),
                  min: parseInt(v, 10) || 0,
                })
              }
              placeholder="50000"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>
          <View style={[styles.inputContainer, styles.halfWidth]}>
            <Text style={styles.subLabel}>Maximum</Text>
            <TextInput
              style={styles.textInput}
              value={formData.preferences?.salaryRange?.max?.toString() || '0'}
              onChangeText={(v) =>
                updateNestedFormData('preferences', 'salaryRange', {
                  ...(formData.preferences?.salaryRange || { min: 0, max: 0 }),
                  max: parseInt(v, 10) || 0,
                })
              }
              placeholder="100000"
              placeholderTextColor="#999"
              keyboardType="numeric"
            />
          </View>
        </View>
      </View>

      <View style={styles.switchContainer}>
        <Text style={styles.inputLabel}>Open to Remote Work</Text>
        <Switch
          value={!!formData.preferences?.remoteWork}
          onValueChange={(v) => updateNestedFormData('preferences', 'remoteWork', v)}
        />
      </View>
    </View>
  )

  const renderCompanyInfo = () => (
    <View style={styles.formSection}>
      <Text style={styles.sectionTitle}>Company Information</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Your Position *</Text>
        <TextInput
          style={[styles.textInput, errors.position && styles.textInputError]}
          value={formData.position}
          onChangeText={(v) => {
            updateFormData('position', v)
            if (errors.position) setErrors((p) => ({ ...p, position: null }))
          }}
          placeholder="e.g. HR Manager, CEO"
          placeholderTextColor="#999"
        />
        {!!errors.position && <Text style={styles.errorText}>{errors.position}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Company Name *</Text>
        <TextInput
          style={[styles.textInput, errors.companyName && styles.textInputError]}
          value={formData.company?.name}
          onChangeText={(v) => updateNestedFormData('company', 'name', v)}
          placeholder="Enter company name"
          placeholderTextColor="#999"
        />
        {!!errors.companyName && <Text style={styles.errorText}>{errors.companyName}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Website</Text>
        <TextInput
          style={[styles.textInput, errors.companyWebsite && styles.textInputError]}
          value={formData.company?.website}
          onChangeText={(v) => {
            updateNestedFormData('company', 'website', v)
            if (errors.companyWebsite) setErrors((p) => ({ ...p, companyWebsite: null }))
          }}
          placeholder="https://company.com"
          placeholderTextColor="#999"
          keyboardType="url"
        />
        {!!errors.companyWebsite && <Text style={styles.errorText}>{errors.companyWebsite}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Industry *</Text>
        <TextInput
          style={[styles.textInput, errors.companyIndustry && styles.textInputError]}
          value={formData.company?.industry}
          onChangeText={(v) => {
            updateNestedFormData('company', 'industry', v)
            if (errors.companyIndustry) setErrors((p) => ({ ...p, companyIndustry: null }))
          }}
          placeholder="e.g. Technology, Healthcare"
          placeholderTextColor="#999"
        />
        {!!errors.companyIndustry && <Text style={styles.errorText}>{errors.companyIndustry}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Company Size</Text>
        <View style={styles.checkboxContainer}>
          {['1-10', '11-50', '51-200', '201-500', '500+'].map((size) => {
            const selected = formData.company?.size === size
            return (
              <TouchableOpacity
                key={size}
                style={[styles.checkbox, selected && styles.checkboxSelected]}
                onPress={() => updateNestedFormData('company', 'size', size)}
              >
                <Text style={[styles.checkboxText, selected && styles.checkboxTextSelected]}>{size}</Text>
              </TouchableOpacity>
            )
          })}
        </View>
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Location</Text>
        <TextInput
          style={styles.textInput}
          value={formData.company?.location}
          onChangeText={(v) => updateNestedFormData('company', 'location', v)}
          placeholder="Company headquarters location"
          placeholderTextColor="#999"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Description</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          value={formData.company?.description}
          onChangeText={(v) => updateNestedFormData('company', 'description', v)}
          placeholder="Describe your company's mission, values, and culture..."
          placeholderTextColor="#999"
          multiline
          numberOfLines={6}
          textAlignVertical="top"
        />
      </View>
    </View>
  )

  const renderAgencyInfo = () => (
    <View style={styles.formSection}>
      <Text style={styles.sectionTitle}>Recruitment Agency Information</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Agency Name *</Text>
        <TextInput
          style={[styles.textInput, errors.agencyName && styles.textInputError]}
          value={formData.agency?.name}
          onChangeText={(v) => {
            updateNestedFormData('agency', 'name', v)
            if (errors.agencyName) setErrors((p) => ({ ...p, agencyName: null }))
          }}
          placeholder="Enter agency name"
          placeholderTextColor="#999"
        />
        {!!errors.agencyName && <Text style={styles.errorText}>{errors.agencyName}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Website</Text>
        <TextInput
          style={[styles.textInput, errors.agencyWebsite && styles.textInputError]}
          value={formData.agency?.website}
          onChangeText={(v) => {
            updateNestedFormData('agency', 'website', v)
            if (errors.agencyWebsite) setErrors((p) => ({ ...p, agencyWebsite: null }))
          }}
          placeholder="https://agency.com"
          placeholderTextColor="#999"
          keyboardType="url"
        />
        {!!errors.agencyWebsite && <Text style={styles.errorText}>{errors.agencyWebsite}</Text>}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Location</Text>
        <TextInput
          style={styles.textInput}
          value={formData.agency?.location}
          onChangeText={(v) => updateNestedFormData('agency', 'location', v)}
          placeholder="Agency location"
          placeholderTextColor="#999"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Description</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          value={formData.agency?.description}
          onChangeText={(v) => updateNestedFormData('agency', 'description', v)}
          placeholder="Describe your agency's specialties and approach..."
          placeholderTextColor="#999"
          multiline
          numberOfLines={6}
          textAlignVertical="top"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Specializations</Text>
        <Text style={styles.helpText}>Industries you recruit for (comma-separated)</Text>
        <TextInput
          style={[styles.textInput, styles.textArea]}
          value={(formData.agency?.specializations || []).join(', ')}
          onChangeText={(v) =>
            updateNestedFormData(
              'agency',
              'specializations',
              v.split(',').map((s) => s.trim()).filter(Boolean)
            )
          }
          placeholder="e.g. Technology, Healthcare, Finance"
          placeholderTextColor="#999"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
      </View>
    </View>
  )

  const getScreenTitle = () => {
    switch (section) {
      case 'basic':
        return 'Basic Information'
      case 'about':
        return 'About You'
      case 'experience':
        return 'Work Experience'
      case 'skills':
        return 'Skills'
      case 'education':
        return 'Education'
      case 'preferences':
        return 'Job Preferences'
      case 'company':
        return 'Company Information'
      case 'agency':
        return 'Agency Information'
      default:
        return 'Edit Profile'
    }
  }

  const renderContent = () => {
    switch (section) {
      case 'basic':
        return renderBasicInfo()
      case 'about':
        return renderAbout()
      case 'experience':
        return renderExperience()
      case 'skills':
        return renderSkills()
      case 'education':
        return renderEducation()
      case 'preferences':
        return renderPreferences()
      case 'company':
        return renderCompanyInfo()
      case 'agency':
        return renderAgencyInfo()
      default:
        return <Text style={{ padding: 20 }}>Section not implemented</Text>
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{getScreenTitle()}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {renderContent()}
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveButtonText}>Save Changes</Text>}
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  backButton: { padding: 5 },
  backButtonText: { fontSize: 16, color: '#007AFF' },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#333333' },
  placeholder: { width: 50 },
  scrollContainer: { flex: 1 },
  formSection: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#333333', marginBottom: 20 },
  inputContainer: { marginBottom: 20 },
  inputLabel: { fontSize: 16, fontWeight: '600', color: '#333333', marginBottom: 8 },
  subLabel: { fontSize: 14, fontWeight: '500', color: '#666666', marginBottom: 6 },
  helpText: { fontSize: 12, color: '#666666', marginBottom: 6 },
  textInput: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333333',
    backgroundColor: '#FFFFFF',
  },
  textArea: { height: 100, paddingTop: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  halfWidth: { width: '48%' },
  skillInputContainer: { flexDirection: 'row', alignItems: 'center' },
  skillInput: { flex: 1, marginRight: 10 },
  addButton: { backgroundColor: '#007AFF', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 },
  addButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  skillsList: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  skillChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  skillText: { fontSize: 14, color: '#333333', marginRight: 6 },
  removeSkillText: { fontSize: 18, color: '#666666', fontWeight: 'bold' },
  experienceItem: { backgroundColor: '#F8F9FA', padding: 15, borderRadius: 8, marginBottom: 15 },
  experienceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  experienceNumber: { fontSize: 16, fontWeight: '600', color: '#333333' },
  removeText: { color: '#FF3B30', fontSize: 14, fontWeight: '500' },
  addItemButton: { backgroundColor: '#E3F2FD', paddingVertical: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  addItemButtonText: { color: '#007AFF', fontSize: 16, fontWeight: '600' },
  switchContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  checkboxContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  checkbox: {
    borderWidth: 1,
    borderColor: '#E5E5EA',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
  },
  checkboxSelected: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  checkboxText: { fontSize: 14, color: '#333333' },
  checkboxTextSelected: { color: '#FFFFFF' },
  footer: { padding: 20, borderTopWidth: 1, borderTopColor: '#E5E5EA' },
  saveButton: { backgroundColor: '#007AFF', paddingVertical: 15, borderRadius: 8, alignItems: 'center' },
  saveButtonDisabled: { backgroundColor: '#CCCCCC' },
  saveButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  textInputError: { borderColor: '#FF3B30', borderWidth: 2 },
  errorText: { color: '#FF3B30', fontSize: 12, marginTop: 4, marginLeft: 4 },
})

export default EditProfileScreen