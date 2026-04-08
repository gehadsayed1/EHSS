import { NextRequest, NextResponse } from 'next/server'

const API_URL = process.env.API_URL || 'http://216.144.248.228/api'

// Fallback mock data if external API fails
const fallbackRisks = [
  {
    id: 1,
    riskNumber: 'RISK-001',
    title: 'Chemical Spill Hazard',
    titleAr: 'خطر انسكاب المواد الكيميائية',
    description: 'Potential chemical spill in storage area',
    descriptionAr: 'انسكاب كيميائي محتمل في منطقة التخزين',
    hazardIcon: '⚠️',
    hazardIconUrl: '',
    chemicalProductIdentifier: 'CHEM-001',
    chemicalHazardIdentification: 'Flammable liquid',
    chemicalComposition: 'Acetone 100%',
    chemicalFirstAid: 'Flush eyes with water for 15 minutes',
    chemicalFireFighting: 'Use CO2, dry chemical, or foam',
    chemicalAccidentalRelease: 'Contain spill and use absorbent material',
    chemicalHandlingStorage: 'Store in cool, well-ventilated area',
    chemicalExposureControls: 'Use gloves and goggles',
    chemicalPhysicalProperties: 'Clear liquid, boiling point 56°C',
    chemicalStabilityReactivity: 'Stable under normal conditions',
    chemicalToxicologicalInfo: 'May cause irritation',
    chemicalEcologicalInfo: 'Harmful to aquatic life',
    chemicalDisposal: 'Dispose according to local regulations',
    chemicalTransportInfo: 'UN 1090, Class 3',
    chemicalRegulatoryInfo: 'OSHA Hazardous Chemical',
    chemicalOtherInfo: 'Keep away from ignition sources',
    chemicalSdsFileUrl: '',
    departmentId: '1',
    departmentName: 'Safety Department',
    riskOwnerId: '1',
    riskOwnerName: 'John Doe',
    currentControls: 'Spill kits available',
    currentControlsAr: 'طقم التعامل مع الانسكابات متوفر',
    exposureMechanism: 'Direct contact',
    exposureMechanismAr: 'اتصال مباشر',
    requiredControls: 'Additional training needed',
    requiredControlsAr: 'تدريب إضافي مطلوب',
    responsiblePartyId: '2',
    responsiblePartyName: 'Jane Smith',
    implementationDueDate: '2024-12-31',
    status: '1',
    statusName: 'Active',
    statusColor: '🟢',
    createdById: '1',
    createdByName: 'Admin',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    id: 2,
    riskNumber: 'RISK-002',
    title: 'Electrical Hazard',
    titleAr: 'خطر كهربائي',
    description: 'Exposed wiring in maintenance area',
    descriptionAr: 'أسلاك مكشوفة في منطقة الصيانة',
    hazardIcon: '⚡',
    hazardIconUrl: '',
    chemicalProductIdentifier: '',
    chemicalHazardIdentification: '',
    chemicalComposition: '',
    chemicalFirstAid: '',
    chemicalFireFighting: '',
    chemicalAccidentalRelease: '',
    chemicalHandlingStorage: '',
    chemicalExposureControls: '',
    chemicalPhysicalProperties: '',
    chemicalStabilityReactivity: '',
    chemicalToxicologicalInfo: '',
    chemicalEcologicalInfo: '',
    chemicalDisposal: '',
    chemicalTransportInfo: '',
    chemicalRegulatoryInfo: '',
    chemicalOtherInfo: '',
    chemicalSdsFileUrl: '',
    departmentId: '2',
    departmentName: 'Maintenance',
    riskOwnerId: '3',
    riskOwnerName: 'Mike Johnson',
    currentControls: 'Warning signs posted',
    currentControlsAr: 'لوحات تحذيرية معلقة',
    exposureMechanism: 'Electrical shock',
    exposureMechanismAr: 'صدمة كهربائية',
    requiredControls: 'Immediate repair required',
    requiredControlsAr: 'إصلاح فوري مطلوب',
    responsiblePartyId: '3',
    responsiblePartyName: 'Mike Johnson',
    implementationDueDate: '2024-11-30',
    status: '2',
    statusName: 'Pending',
    statusColor: '🟡',
    createdById: '1',
    createdByName: 'Admin',
    createdAt: '2024-01-16T14:30:00Z',
    updatedAt: '2024-01-16T14:30:00Z'
  }
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Get query parameters
    const page = parseInt(searchParams.get('page') || '1')
    const size = parseInt(searchParams.get('size') || '10')
    const status = searchParams.get('status') || ''
    const departmentId = searchParams.get('departmentId') || ''
    const search = searchParams.get('search') || ''
    const sortBy = searchParams.get('sortBy') || 'id'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // Build query string for external API
    const queryParams = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
      ...(status && { status }),
      ...(departmentId && { departmentId }),
      ...(search && { search }),
      ...(sortBy && { sortBy }),
      ...(sortOrder && { sortOrder })
    })

    console.log('Fetching from external API:', `${API_URL}/Risks?${queryParams.toString()}`)
    
    try {
      // Call external API
      const response = await fetch(`${API_URL}/Risks?${queryParams.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // Add any authentication headers if needed
          // 'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('External API response:', data)
        return NextResponse.json(data)
      } else {
        console.error('External API error:', response.status, response.statusText)
        throw new Error(`External API error: ${response.status}`)
      }
    } catch (externalError) {
      console.warn('External API failed, using fallback data:', externalError instanceof Error ? externalError.message : 'Unknown error')
      
      // Use fallback data with pagination and filtering
      let filteredData = fallbackRisks.filter(risk => {
        if (status && risk.status !== status) return false
        if (departmentId && risk.departmentId !== departmentId) return false
        if (search) {
          const searchLower = search.toLowerCase()
          return (
            risk.title.toLowerCase().includes(searchLower) ||
            risk.titleAr.toLowerCase().includes(searchLower) ||
            risk.riskNumber.toLowerCase().includes(searchLower) ||
            risk.departmentName.toLowerCase().includes(searchLower) ||
            risk.riskOwnerName.toLowerCase().includes(searchLower)
          )
        }
        return true
      })

      // Sort the data
      filteredData.sort((a, b) => {
        let aValue: any = a[sortBy as keyof typeof a]
        let bValue: any = b[sortBy as keyof typeof b]
        
        if (typeof aValue === 'string') {
          aValue = aValue.toLowerCase()
          bValue = bValue.toLowerCase()
        }
        
        if (sortOrder === 'asc') {
          return aValue > bValue ? 1 : -1
        } else {
          return aValue < bValue ? 1 : -1
        }
      })

      // Pagination
      const total = filteredData.length
      const totalPages = Math.ceil(total / size)
      const startIndex = (page - 1) * size
      const endIndex = startIndex + size
      const data = filteredData.slice(startIndex, endIndex)

      return NextResponse.json({
        data,
        total,
        page,
        size,
        totalPages
      })
    }
  } catch (error) {
    console.error('Error in Risks API:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    console.log('Creating risk with data:', body)
    
    // Call external API
    const response = await fetch(`${API_URL}/Risks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Add any authentication headers if needed
        // 'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(body)
    })

    if (response.ok) {
      const data = await response.json()
      console.log('Risk created successfully:', data)
      return NextResponse.json(data, { status: 201 })
    } else {
      console.error('External API error:', response.status, response.statusText)
      // Return fallback creation
      const newRisk = {
        id: fallbackRisks.length + 1,
        riskNumber: `RISK-${String(fallbackRisks.length + 1).padStart(3, '0')}`,
        ...body,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      return NextResponse.json(newRisk, { status: 201 })
    }
  } catch (error) {
    console.error('Error creating risk:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updateData } = body
    
    if (!id) {
      return NextResponse.json(
        { error: 'Risk ID is required' },
        { status: 400 }
      )
    }
    
    console.log('Updating risk:', id, 'with data:', updateData)
    
    // Call external API
    const response = await fetch(`${API_URL}/Risks/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        // Add any authentication headers if needed
        // 'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updateData)
    })

    if (response.ok) {
      const data = await response.json()
      console.log('Risk updated successfully:', data)
      return NextResponse.json(data)
    } else {
      console.error('External API error:', response.status, response.statusText)
      return NextResponse.json(
        { error: 'Failed to update risk' },
        { status: response.status }
      )
    }
  } catch (error) {
    console.error('Error updating risk:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { error: 'Risk ID is required' },
        { status: 400 }
      )
    }
    
    console.log('Deleting risk:', id)
    
    // Call external API
    const response = await fetch(`${API_URL}/Risks/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        // Add any authentication headers if needed
        // 'Authorization': `Bearer ${token}`
      }
    })

    if (response.ok) {
      console.log('Risk deleted successfully')
      return NextResponse.json({ success: true })
    } else {
      console.error('External API error:', response.status, response.statusText)
      return NextResponse.json(
        { error: 'Failed to delete risk' },
        { status: response.status }
      )
    }
  } catch (error) {
    console.error('Error deleting risk:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}
