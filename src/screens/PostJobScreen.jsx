import React, { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, StatusBar, ActivityIndicator, Alert,
} from 'react-native'
import { useDispatch, useSelector } from 'react-redux'
import { postJob } from '../store/jobsSlice'
import { selectJobs } from '../store/store'

const PostJobScreen = ({ navigation, route }) => {
  const dispatch = useDispatch()
  const { posting } = useSelector(selectJobs)
  const { user, userProfile } = route.params || {}

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    company: userProfile?.userType === 'company_poster' ? userProfile?.profile?.company?.name || '' : '',
    location: '',
    jobType: 'full-time',
    experience: 'entry',
    salary: '',
    requirements: [],
    benefits: [],
    requirementInput: '',
    benefitInput: '',
  })
  const [errors, setErrors] = useState({})

  const updateFormData = (field, value) => {
    setFormData((p) => ({ ...p, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: null }))
  }

  const addRequirement = () => {
    const v = formData.requirementInput?.trim()
    if (v && !formData.requirements.includes(v)) {
      setFormData((p) => ({ ...p, requirements: [...p.requirements, v], requirementInput: '' }))
    }
  }
  const removeRequirement = (i) => setFormData((p) => ({ ...p, requirements: p.requirements.filter((_, idx) => idx !== i) }))
  const addBenefit = () => {
    const v = formData.benefitInput?.trim()
    if (v && !formData.benefits.includes(v)) {
      setFormData((p) => ({ ...p, benefits: [...p.benefits, v], benefitInput: '' }))
    }
  }
  const removeBenefit = (i) => setFormData((p) => ({ ...p, benefits: p.benefits.filter((_, idx) => idx !== i) }))

  const validateForm = () => {
    const newErrors = {}
    if (!formData.title?.trim()) newErrors.title = 'Job title is required'
    if (!formData.description?.trim()) newErrors.description = 'Job description is required'
    if (!formData.company?.trim()) newErrors.company = 'Company name is required'
    if (!formData.location?.trim()) newErrors.location = 'Location is required'
    if (formData.salary && !/^\$?\d+(?:,\d{3})*(?:\.\d{2})?(?:\s*-\s*\$?\d+(?:,\d{3})*(?:\.\d{2})?)?(?:\s*\/\s*(year|month|hour))?$/i.test(formData.salary)) {
      newErrors.salary = 'Please enter a valid salary format (e.g., $50,000 - $70,000/year)'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handlePostJob = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fix the errors below before posting the job.')
      return
    }
    const jobData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      company: formData.company.trim(),
      location: formData.location.trim(),
      jobType: formData.jobType,
      experience: formData.experience,
      salary: formData.salary.trim() || null,
      requirements: formData.requirements,
      benefits: formData.benefits,
    }
    const res = await dispatch(postJob(jobData))
    if (res?.payload?.success || res?.success) {
      navigation.goBack()
    }
  }

  const jobTypes = [
    { value: 'full-time', label: 'Full-time' },
    { value: 'part-time', label: 'Part-time' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' },
  ]
  const experienceLevels = [
    { value: 'entry', label: 'Entry Level' },
    { value: 'mid', label: 'Mid Level' },
    { value: 'senior', label: 'Senior Level' },
    { value: 'executive', label: 'Executive' },
  ]

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View className="header" style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post a Job</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.formSection}>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Job Title *</Text>
            <TextInput
              style={[styles.textInput, errors.title && styles.textInputError]}
              value={formData.title}
              onChangeText={(v) => updateFormData('title', v)}
              placeholder="e.g. Senior Software Engineer"
              placeholderTextColor="#999"
            />
            {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Company *</Text>
            <TextInput
              style={[styles.textInput, errors.company && styles.textInputError]}
              value={formData.company}
              onChangeText={(v) => updateFormData('company', v)}
              placeholder={userProfile?.userType === 'company_poster' ? 'Your company name' : 'Enter company name'}
              placeholderTextColor="#999"
              editable={true}
            />
            {errors.company && <Text style={styles.errorText}>{errors.company}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Location *</Text>
            <TextInput
              style={[styles.textInput, errors.location && styles.textInputError]}
              value={formData.location}
              onChangeText={(v) => updateFormData('location', v)}
              placeholder="e.g. San Francisco, CA or Remote"
              placeholderTextColor="#999"
            />
            {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Job Type</Text>
            <View style={styles.checkboxContainer}>
              {jobTypes.map((t) => (
                <TouchableOpacity
                  key={t.value}
                  style={[styles.checkbox, formData.jobType === t.value && styles.checkboxSelected]}
                  onPress={() => updateFormData('jobType', t.value)}
                >
                  <Text style={[styles.checkboxText, formData.jobType === t.value && styles.checkboxTextSelected]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Experience Level</Text>
            <View style={styles.checkboxContainer}>
              {experienceLevels.map((lvl) => (
                <TouchableOpacity
                  key={lvl.value}
                  style={[styles.checkbox, formData.experience === lvl.value && styles.checkboxSelected]}
                  onPress={() => updateFormData('experience', lvl.value)}
                >
                  <Text style={[styles.checkboxText, formData.experience === lvl.value && styles.checkboxTextSelected]}>
                    {lvl.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Salary (Optional)</Text>
            <TextInput
              style={[styles.textInput, errors.salary && styles.textInputError]}
              value={formData.salary}
              onChangeText={(v) => updateFormData('salary', v)}
              placeholder="e.g. $80,000 - $120,000/year"
              placeholderTextColor="#999"
            />
            {errors.salary && <Text style={styles.errorText}>{errors.salary}</Text>}
            <Text style={styles.helpText}>Examples: $50,000/year, $25/hour, $5,000/month</Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Job Description *</Text>
            <TextInput
              style={[styles.textInput, styles.textArea, errors.description && styles.textInputError]}
              value={formData.description}
              onChangeText={(v) => updateFormData('description', v)}
              placeholder="Describe the role, responsibilities, and what you're looking for..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
            {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Requirements</Text>
            <View style={styles.skillInputContainer}>
              <TextInput
                style={[styles.textInput, styles.skillInput]}
                value={formData.requirementInput}
                onChangeText={(v) => updateFormData('requirementInput', v)}
                placeholder="Enter a requirement"
                placeholderTextColor="#999"
                onSubmitEditing={addRequirement}
              />
              <TouchableOpacity style={styles.addButton} onPress={addRequirement}>
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.skillsList}>
              {formData.requirements.map((r, i) => (
                <View key={i} style={styles.skillChip}>
                  <Text style={styles.skillText}>{r}</Text>
                  <TouchableOpacity onPress={() => removeRequirement(i)}>
                    <Text style={styles.removeSkillText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Benefits & Perks</Text>
            <View style={styles.skillInputContainer}>
              <TextInput
                style={[styles.textInput, styles.skillInput]}
                value={formData.benefitInput}
                onChangeText={(v) => updateFormData('benefitInput', v)}
                placeholder="Enter a benefit"
                placeholderTextColor="#999"
                onSubmitEditing={addBenefit}
              />
              <TouchableOpacity style={styles.addButton} onPress={addBenefit}>
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.skillsList}>
              {formData.benefits.map((b, i) => (
                <View key={i} style={styles.skillChip}>
                  <Text style={styles.skillText}>{b}</Text>
                  <TouchableOpacity onPress={() => removeBenefit(i)}>
                    <Text style={styles.removeSkillText}>×</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.postButton, posting && styles.postButtonDisabled]}
          onPress={handlePostJob}
          disabled={posting}
        >
          {posting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.postButtonText}>Post Job</Text>}
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#E5E5EA',
  },
  backButton: { padding: 5 },
  backButtonText: { fontSize: 16, color: '#007AFF' },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#333333' },
  placeholder: { width: 50 },
  scrollContainer: { flex: 1 },
  formSection: { padding: 20 },
  inputContainer: { marginBottom: 20 },
  inputLabel: { fontSize: 16, fontWeight: '600', color: '#333333', marginBottom: 8 },
  helpText: { fontSize: 12, color: '#666666', marginTop: 4 },
  textInput: {
    borderWidth: 1, borderColor: '#E5E5EA', borderRadius: 8, paddingHorizontal: 15, paddingVertical: 12,
    fontSize: 16, color: '#333333', backgroundColor: '#FFFFFF',
  },
  textArea: { height: 120, paddingTop: 12 },
  skillInputContainer: { flexDirection: 'row', alignItems: 'center' },
  skillInput: { flex: 1, marginRight: 10 },
  addButton: { backgroundColor: '#007AFF', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8 },
  addButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  skillsList: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  skillChip: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F0F0',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, marginRight: 8, marginBottom: 8,
  },
  skillText: { fontSize: 14, color: '#333333', marginRight: 6 },
  removeSkillText: { fontSize: 18, color: '#666666', fontWeight: 'bold' },
  checkboxContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  checkbox: { borderWidth: 1, borderColor: '#E5E5EA', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginRight: 10, marginBottom: 10 },
  checkboxSelected: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  checkboxText: { fontSize: 14, color: '#333333' },
  checkboxTextSelected: { color: '#FFFFFF' },
  footer: { padding: 20, borderTopWidth: 1, borderTopColor: '#E5E5EA' },
  postButton: { backgroundColor: '#34C759', paddingVertical: 15, borderRadius: 8, alignItems: 'center' },
  postButtonDisabled: { backgroundColor: '#CCCCCC' },
  postButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  textInputError: { borderColor: '#FF3B30', borderWidth: 2 },
  errorText: { color: '#FF3B30', fontSize: 12, marginTop: 4, marginLeft: 4 },
})

export default PostJobScreen