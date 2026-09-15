import { PrismaClient, UserRole, AccountStatus, SpecialistType, ConsultationType, AvailabilityStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const saltRounds = 12;

  // Create sample doctors
  const doctors = [
    {
      name: 'Dr. Anjali Sharma',
      email: 'anjali.sharma@curaai.com',
      phoneNumber: '9876543210',
      gender: 'female',
      specialization: SpecialistType.GENERAL_PRACTITIONER,
      yearsOfExperience: 12,
      languages: ['en', 'hi', 'pa'],
      fees: 500,
      hospitalName: 'Apollo Hospital',
      bio: 'Experienced general practitioner with focus on preventive care and chronic disease management.',
      qualifications: 'MBBS, MD (Internal Medicine)',
      rating: 4.7,
    },
    {
      name: 'Dr. Rajesh Kumar',
      email: 'rajesh.kumar@curaai.com',
      phoneNumber: '9876543211',
      gender: 'male',
      specialization: SpecialistType.CARDIOLOGIST,
      yearsOfExperience: 15,
      languages: ['en', 'hi', 'ta'],
      fees: 1500,
      hospitalName: 'Fortis Hospital',
      bio: 'Senior cardiologist specializing in interventional cardiology and heart failure management.',
      qualifications: 'MBBS, MD, DM (Cardiology)',
      rating: 4.9,
    },
    {
      name: 'Dr. Priya Patel',
      email: 'priya.patel@curaai.com',
      phoneNumber: '9876543212',
      gender: 'female',
      specialization: SpecialistType.NEUROLOGIST,
      yearsOfExperience: 10,
      languages: ['en', 'hi', 'gu'],
      fees: 1200,
      hospitalName: 'Medanta Hospital',
      bio: 'Neurologist with expertise in stroke management, epilepsy, and movement disorders.',
      qualifications: 'MBBS, MD, DM (Neurology)',
      rating: 4.8,
    },
    {
      name: 'Dr. Suresh Menon',
      email: 'suresh.menon@curaai.com',
      phoneNumber: '9876543213',
      gender: 'male',
      specialization: SpecialistType.PULMONOLOGIST,
      yearsOfExperience: 18,
      languages: ['en', 'ml', 'kn'],
      fees: 1000,
      hospitalName: 'Manipal Hospital',
      bio: 'Pulmonologist specializing in respiratory diseases, sleep medicine, and critical care.',
      qualifications: 'MBBS, MD (Pulmonary Medicine)',
      rating: 4.6,
    },
    {
      name: 'Dr. Meera Reddy',
      email: 'meera.reddy@curaai.com',
      phoneNumber: '9876543214',
      gender: 'female',
      specialization: SpecialistType.DERMATOLOGIST,
      yearsOfExperience: 8,
      languages: ['en', 'te', 'hi'],
      fees: 800,
      hospitalName: 'Care Hospital',
      bio: 'Dermatologist specializing in cosmetic dermatology, skin cancer screening, and pediatric dermatology.',
      qualifications: 'MBBS, MD (Dermatology)',
      rating: 4.5,
    },
  ];

  for (const doctorData of doctors) {
    const hashedPassword = await bcrypt.hash('Doctor@123', saltRounds);

    const user = await prisma.user.upsert({
      where: { email: doctorData.email },
      update: {},
      create: {
        name: doctorData.name,
        email: doctorData.email,
        password: hashedPassword,
        role: UserRole.DOCTOR,
        accountStatus: AccountStatus.ACTIVE,
        phoneNumber: doctorData.phoneNumber,
        gender: doctorData.gender,
        address: 'Mumbai, India',
      },
    });

    await prisma.doctor.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        specialization: doctorData.specialization,
        yearsOfExperience: doctorData.yearsOfExperience,
        languages: doctorData.languages,
        fees: doctorData.fees,
        hospitalName: doctorData.hospitalName,
        bio: doctorData.bio,
        qualifications: doctorData.qualifications,
        consultationType: ConsultationType.VIDEO,
        availabilityStatus: AvailabilityStatus.AVAILABLE,
        rating: doctorData.rating,
        totalReviews: Math.floor(Math.random() * 200) + 50,
      },
    });
  }

  // Create sample patient
  const patientPassword = await bcrypt.hash('Patient@123', saltRounds);
  await prisma.user.upsert({
    where: { email: 'patient@curaai.com' },
    update: {},
    create: {
      name: 'Test Patient',
      email: 'patient@curaai.com',
      password: patientPassword,
      role: UserRole.PATIENT,
      accountStatus: AccountStatus.ACTIVE,
      phoneNumber: '9999999999',
      gender: 'male',
      address: 'Delhi, India',
    },
  });

  // Create sample hospitals
  const hospitals = [
    {
      name: 'Apollo Hospital',
      address: 'Sarita Vihar, New Delhi',
      city: 'New Delhi',
      state: 'Delhi',
      country: 'India',
      postalCode: '110076',
      phone: '+91-11-2692-5858',
      website: 'https://www.apollohospitals.com',
      rating: 4.7,
      beds: 700,
      bedsAvailable: 45,
      emergency: true,
      services: ['Cardiology', 'Neurology', 'Oncology', 'Orthopedics', 'Pediatrics'],
      latitude: 28.5355,
      longitude: 77.2850,
    },
    {
      name: 'Fortis Hospital',
      address: 'Vasant Kunj, New Delhi',
      city: 'New Delhi',
      state: 'Delhi',
      country: 'India',
      postalCode: '110070',
      phone: '+91-11-4277-6222',
      website: 'https://www.fortishealthcare.com',
      rating: 4.6,
      beds: 500,
      bedsAvailable: 30,
      emergency: true,
      services: ['Cardiology', 'Oncology', 'Neurology', 'Gastroenterology'],
      latitude: 28.5195,
      longitude: 77.1570,
    },
    {
      name: 'Medanta Hospital',
      address: 'Sector 38, Gurugram',
      city: 'Gurugram',
      state: 'Haryana',
      country: 'India',
      postalCode: '122001',
      phone: '+91-124-414-1414',
      website: 'https://www.medanta.org',
      rating: 4.8,
      beds: 1250,
      bedsAvailable: 75,
      emergency: true,
      services: ['Multi-Specialty', 'Cardiac Surgery', 'Neurosurgery', 'Transplants'],
      latitude: 28.4394,
      longitude: 77.0428,
    },
    {
      name: 'Manipal Hospital',
      address: 'HAL Old Airport Road, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka',
      country: 'India',
      postalCode: '560017',
      phone: '+91-80-2502-4444',
      website: 'https://www.manipalhospitals.com',
      rating: 4.5,
      beds: 650,
      bedsAvailable: 50,
      emergency: true,
      services: ['Multi-Specialty', 'Pulmonology', 'Cardiology'],
      latitude: 12.9591,
      longitude: 77.6483,
    },
    {
      name: 'Care Hospital',
      address: 'Banjara Hills, Hyderabad',
      city: 'Hyderabad',
      state: 'Telangana',
      country: 'India',
      postalCode: '500034',
      phone: '+91-40-3041-8888',
      website: 'https://www.carehospitals.com',
      rating: 4.4,
      beds: 450,
      bedsAvailable: 35,
      emergency: true,
      services: ['Multi-Specialty', 'Dermatology', 'Pediatrics'],
      latitude: 17.4126,
      longitude: 78.4486,
    },
  ];

  for (const hospitalData of hospitals) {
    await prisma.hospital.upsert({
      where: { id: `hospital-${hospitalData.name.toLowerCase().replace(/\s+/g, '-')}` },
      update: {},
      create: {
        id: `hospital-${hospitalData.name.toLowerCase().replace(/\s+/g, '-')}`,
        ...hospitalData,
      },
    });
  }

  // Find all patients to assign records to (including test patient and any registered user)
  const allPatients = await prisma.user.findMany({
    where: { role: UserRole.PATIENT },
  });

  const allDoctors = await prisma.doctor.findMany({
    include: { user: true },
  });

  for (const patient of allPatients) {
    // Add Medical Records
    const sampleRecords = [
      {
        title: 'Complete Blood Count (CBC)',
        description: 'Routine blood panel - Normal WBC, RBC and Hemoglobin levels.',
        type: 'Lab Report',
        source: 'Apollo Diagnostics',
        fileUrl: 'https://example.com/reports/cbc.pdf',
      },
      {
        title: 'Chest X-Ray (PA View)',
        description: 'Clear lung fields, normal cardiothoracic ratio.',
        type: 'Imaging',
        source: 'Fortis Radiology',
        fileUrl: 'https://example.com/reports/chest-xray.pdf',
      },
      {
        title: 'Cardiology Consultation Prescription',
        description: 'Prescribed Atorvastatin 10mg daily and lifestyle modifications.',
        type: 'Prescription',
        source: 'Dr. Rajesh Kumar',
        fileUrl: 'https://example.com/reports/rx-cardio.pdf',
      },
      {
        title: 'Lipid Profile Report',
        description: 'Cholesterol: 185 mg/dL, HDL: 48 mg/dL, Triglycerides: 140 mg/dL.',
        type: 'Lab Report',
        source: 'Medanta Labs',
        fileUrl: 'https://example.com/reports/lipid.pdf',
      },
    ];

    for (const rec of sampleRecords) {
      const existing = await prisma.medicalRecord.findFirst({
        where: { userId: patient.id, title: rec.title },
      });
      if (!existing) {
        await prisma.medicalRecord.create({
          data: {
            userId: patient.id,
            ...rec,
          },
        });
      }
    }

    // Add Appointments if doctors exist
    if (allDoctors.length > 0) {
      const doc1 = allDoctors[0];
      const doc2 = allDoctors[1] || allDoctors[0];

      const existingAppt = await prisma.appointment.findFirst({
        where: { patientId: patient.id },
      });

      if (!existingAppt) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(10, 0, 0, 0);

        const tomorrowEnd = new Date(tomorrow);
        tomorrowEnd.setHours(10, 30, 0, 0);

        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 5);
        nextWeek.setHours(14, 0, 0, 0);

        const nextWeekEnd = new Date(nextWeek);
        nextWeekEnd.setHours(14, 30, 0, 0);

        await prisma.appointment.create({
          data: {
            patientId: patient.id,
            doctorId: doc1.id,
            appointmentType: ConsultationType.VIDEO,
            startTime: tomorrow,
            endTime: tomorrowEnd,
            status: 'CONFIRMED',
            reason: 'Routine Health Checkup',
            symptoms: 'Mild fatigue',
          },
        });

        await prisma.appointment.create({
          data: {
            patientId: patient.id,
            doctorId: doc2.id,
            appointmentType: ConsultationType.PHYSICAL,
            startTime: nextWeek,
            endTime: nextWeekEnd,
            status: 'PENDING',
            reason: 'Follow-up Consultation',
            symptoms: 'Blood pressure monitoring',
          },
        });
      }
    }
  }

  console.log('✅ Database seeded successfully with demo records & appointments!');
  console.log('\n📝 Sample credentials:');
  console.log('Patient: patient@curaai.com / Patient@123');
  console.log('Doctors:');
  doctors.forEach(d => {
    console.log(`  - ${d.email} / Doctor@123`);
  });
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
