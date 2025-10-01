import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  AppBar,
  Toolbar,
  Menu,
  MenuItem,
  IconButton,
  Paper,
  Divider,
  Rating,
  useTheme,
  useMediaQuery,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Select,
  FormControl,
  InputLabel,
  Drawer,
  Fab
} from '@mui/material';
import {
  Language as LanguageIcon,
  Star as StarIcon,
  CheckCircle as CheckIcon,
  ArrowForward as ArrowIcon,
  PlayArrow as PlayIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  CloudDone as CloudIcon,
  Support as SupportIcon,
  TrendingUp as TrendingIcon,
  People as PeopleIcon,
  LocalHospital as HospitalIcon,
  Healing as HealingIcon,
  Medication as MedicationIcon,
  Psychology as PsychologyIcon,
  ExpandMore as ExpandMoreIcon,
  Menu as MenuIcon,
  Close as CloseIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  WhatsApp as WhatsAppIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';

const EnterpriseLandingPage = () => {
  const [language, setLanguage] = useState('en');
  const [languageAnchor, setLanguageAnchor] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    organization: '',
    specialty: '',
    message: ''
  });

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Multi-language content
  const content = {
    en: {
      nav: {
        features: 'Features',
        pricing: 'Pricing',
        demo: 'Live Demo',
        contact: 'Contact',
        login: 'Login'
      },
      hero: {
        title: 'India\'s Most Advanced Medical Practice Management Platform',
        subtitle: 'Unified HMS, Dental & Pharmacy Management with AI-Powered Insights, OCR Document Processing, and Mobile QR Health Records',
        cta: 'Book Free Demo',
        trusted: 'Trusted by 2,500+ Healthcare Providers across India'
      },
      features: {
        title: 'Everything Your Medical Practice Needs',
        subtitle: 'From small clinics to multi-specialty hospitals',
        items: [
          {
            icon: <HospitalIcon />,
            title: 'Complete HMS Solution',
            desc: 'OPD, IPD, Billing, Pharmacy, Lab - all in one platform'
          },
          {
            icon: <HealingIcon />,
            title: 'Dental Practice Management',
            desc: 'Specialized tools for dental clinics and orthodontic practices'
          },
          {
            icon: <MedicationIcon />,
            title: 'Pharmacy Management',
            desc: 'Inventory, sales, compliance and regulatory reporting'
          },
          {
            icon: <PsychologyIcon />,
            title: 'AI-Powered Insights',
            desc: 'Clinical decision support and business intelligence'
          }
        ]
      },
      pricing: {
        title: 'Simple, Transparent Pricing',
        subtitle: 'Choose the plan that fits your practice size and needs',
        currency: '₹',
        plans: [
          {
            name: 'Starter',
            price: '3,999',
            period: '/month',
            description: 'Perfect for small clinics and solo practitioners',
            features: [
              '500 Patients',
              '2 Users',
              'Choice of 1 Module (HMS/Dental/Pharmacy)',
              'Basic Reports',
              'Email Support',
              'Mobile App Access'
            ],
            popular: false
          },
          {
            name: 'Professional',
            price: '11,999',
            period: '/month',
            description: 'Ideal for growing practices and multi-doctor clinics',
            features: [
              '2,000 Patients',
              '10 Users',
              'All Modules (HMS + Dental + Pharmacy)',
              'Advanced Analytics',
              'OCR Document Processing',
              'QR Health Records',
              'Priority Support',
              'WhatsApp Integration'
            ],
            popular: true
          },
          {
            name: 'Enterprise',
            price: '24,999',
            period: '/month',
            description: 'Complete solution for hospitals and healthcare networks',
            features: [
              'Unlimited Patients',
              'Unlimited Users',
              'AI Diagnostic Assistance',
              'Telemedicine Platform',
              'Custom Integrations',
              'Advanced Security',
              'Dedicated Account Manager',
              '24/7 Phone Support'
            ],
            popular: false
          }
        ]
      },
      testimonials: [
        {
          name: 'Dr. Rajesh Sharma',
          role: 'Chief Medical Officer',
          hospital: 'Apollo Hospitals, Mumbai',
          rating: 5,
          text: 'Kleeoh transformed our hospital operations. The AI insights help us make better clinical decisions daily.'
        },
        {
          name: 'Dr. Priya Patel',
          role: 'Dental Surgeon',
          hospital: 'Smile Care Dental Clinic, Ahmedabad',
          rating: 5,
          text: 'The dental module is incredibly comprehensive. Patient management has never been easier.'
        },
        {
          name: 'Ramesh Kumar',
          role: 'Pharmacy Owner',
          hospital: 'MedPlus Pharmacy Chain, Bangalore',
          rating: 5,
          text: 'Inventory management and regulatory compliance features saved us countless hours and reduced errors.'
        }
      ],
      contact: {
        title: 'Ready to Transform Your Practice?',
        subtitle: 'Schedule a personalized demo and see how Kleeoh can revolutionize your healthcare delivery',
        form: {
          name: 'Full Name',
          email: 'Email Address',
          phone: 'Phone Number',
          organization: 'Organization Name',
          specialty: 'Medical Specialty',
          message: 'Tell us about your requirements',
          submit: 'Schedule Demo'
        }
      }
    },
    hi: {
      nav: {
        features: 'विशेषताएं',
        pricing: 'मूल्य निर्धारण',
        demo: 'लाइव डेमो',
        contact: 'संपर्क',
        login: 'लॉगिन'
      },
      hero: {
        title: 'भारत का सबसे उन्नत मेडिकल प्रैक्टिस मैनेजमेंट प्लेटफॉर्म',
        subtitle: 'एकीकृत HMS, डेंटल और फार्मेसी मैनेजमेंट एआई-संचालित अंतर्दृष्टि के साथ',
        cta: 'निःशुल्क डेमो बुक करें',
        trusted: 'भारत भर के 2,500+ स्वास्थ्य सेवा प्रदाताओं द्वारा विश्वसनीय'
      },
      features: {
        title: 'आपकी मेडिकल प्रैक्टिस के लिए सब कुछ',
        subtitle: 'छोटे क्लिनिक से लेकर मल्टी-स्पेशियलिटी अस्पताल तक',
        items: [
          {
            icon: <HospitalIcon />,
            title: 'संपूर्ण HMS समाधान',
            desc: 'OPD, IPD, बिलिंग, फार्मेसी, लैब - सभी एक प्लेटफॉर्म में'
          },
          {
            icon: <HealingIcon />,
            title: 'डेंटल प्रैक्टिस मैनेजमेंट',
            desc: 'डेंटल क्लिनिक और ऑर्थोडॉन्टिक प्रैक्टिस के लिए विशेषीकृत उपकरण'
          },
          {
            icon: <MedicationIcon />,
            title: 'फार्मेसी मैनेजमेंट',
            desc: 'इन्वेंटरी, बिक्री, अनुपालन और नियामक रिपोर्टिंग'
          },
          {
            icon: <PsychologyIcon />,
            title: 'एआई-संचालित अंतर्दृष्टि',
            desc: 'क्लिनिकल निर्णय समर्थन और व्यावसायिक बुद्धिमत्ता'
          }
        ]
      },
      pricing: {
        title: 'सरल, पारदर्शी मूल्य निर्धारण',
        subtitle: 'अपनी प्रैक्टिस के आकार और आवश्यकताओं के अनुकूल योजना चुनें',
        currency: '₹',
        plans: [
          {
            name: 'स्टार्टर',
            price: '3,999',
            period: '/माह',
            description: 'छोटे क्लिनिक और एकल चिकित्सकों के लिए उपयुक्त',
            features: [
              '500 मरीज़',
              '2 उपयोगकर्ता',
              '1 मॉड्यूल का विकल्प',
              'बुनियादी रिपोर्ट',
              'ईमेल सहायता',
              'मोबाइल ऐप एक्सेस'
            ],
            popular: false
          },
          {
            name: 'प्रोफेशनल',
            price: '11,999',
            period: '/माह',
            description: 'बढ़ती प्रैक्टिस और मल्टी-डॉक्टर क्लिनिक के लिए आदर्श',
            features: [
              '2,000 मरीज़',
              '10 उपयोगकर्ता',
              'सभी मॉड्यूल',
              'उन्नत एनालिटिक्स',
              'OCR दस्तावेज़ प्रसंस्करण',
              'QR स्वास्थ्य रिकॉर्ड',
              'प्राथमिकता सहायता',
              'व्हाट्सऐप एकीकरण'
            ],
            popular: true
          },
          {
            name: 'एंटरप्राइज़',
            price: '24,999',
            period: '/माह',
            description: 'अस्पतालों और स्वास्थ्य नेटवर्क के लिए पूर्ण समाधान',
            features: [
              'असीमित मरीज़',
              'असीमित उपयोगकर्ता',
              'एआई डायग्नोस्टिक सहायता',
              'टेलीमेडिसिन प्लेटफॉर्म',
              'कस्टम एकीकरण',
              'उन्नत सुरक्षा',
              'समर्पित खाता प्रबंधक',
              '24/7 फोन सहायता'
            ],
            popular: false
          }
        ]
      },
      contact: {
        title: 'अपनी प्रैक्टिस को बदलने के लिए तैयार हैं?',
        subtitle: 'व्यक्तिगत डेमो शेड्यूल करें और देखें कि Kleeoh आपकी स्वास्थ्य सेवा को कैसे क्रांतिकारी बना सकता है',
        form: {
          name: 'पूरा नाम',
          email: 'ईमेल पता',
          phone: 'फोन नंबर',
          organization: 'संगठन का नाम',
          specialty: 'चिकित्सा विशेषता',
          message: 'अपनी आवश्यकताओं के बारे में बताएं',
          submit: 'डेमो शेड्यूल करें'
        }
      }
    },
    gu: {
      nav: {
        features: 'વિશેષતાઓ',
        pricing: 'કિંમત',
        demo: 'લાઇવ ડેમો',
        contact: 'સંપર્ક',
        login: 'લોગિન'
      },
      hero: {
        title: 'ભારતનું સૌથી અદ્યતન મેડિકલ પ્રેક્ટિસ મેનેજમેન્ટ પ્લેટફોર્મ',
        subtitle: 'એકીકૃત HMS, ડેન્ટલ અને ફાર્મસી મેનેજમેન્ટ AI-સંચાલિત અંતદર્શન સાથે',
        cta: 'મફત ડેમો બુક કરો',
        trusted: 'ભારતભરના 2,500+ આરોગ્યસેવા પ્રદાતાઓ દ્વારા વિશ્વસનીય'
      },
      features: {
        title: 'તમારી મેડિકલ પ્રેક્ટિસ માટે બધું',
        subtitle: 'નાના ક્લિનિકથી લઈને મલ્ટિ-સ્પેશિયાલિટી હોસ્પિટલ સુધી',
        items: [
          {
            icon: <HospitalIcon />,
            title: 'સંપૂર્ણ HMS સોલ્યુશન',
            desc: 'OPD, IPD, બિલિંગ, ફાર્મસી, લેબ - બધું એક પ્લેટફોર્મમાં'
          },
          {
            icon: <HealingIcon />,
            title: 'ડેન્ટલ પ્રેક્ટિસ મેનેજમેન્ટ',
            desc: 'ડેન્ટલ ક્લિનિક અને ઓર્થોડોન્ટિક પ્રેક્ટિસ માટે વિશેષ સાધનો'
          },
          {
            icon: <MedicationIcon />,
            title: 'ફાર્મસી મેનેજમેન્ટ',
            desc: 'ઇન્વેન્ટરી, વેચાણ, પાલન અને નિયમનકારી રિપોર્ટિંગ'
          },
          {
            icon: <PsychologyIcon />,
            title: 'AI-સંચાલિત અંતદર્શન',
            desc: 'ક્લિનિકલ નિર્ણય સહાયતા અને વ્યાવસાયિક બુદ્ધિમત્તા'
          }
        ]
      },
      contact: {
        title: 'તમારી પ્રેક્ટિસ બદલવા માટે તૈયાર છો?',
        subtitle: 'વ્યક્તિગત ડેમો શેડ્યૂલ કરો અને જુઓ કે Kleeoh તમારી આરોગ્યસેવાને કેવી રીતે ક્રાંતિકારી બનાવી શકે છે',
        form: {
          name: 'પૂરું નામ',
          email: 'ઇમેઇલ સરનામું',
          phone: 'ફોન નંબર',
          organization: 'સંસ્થાનું નામ',
          specialty: 'મેડિકલ સ્પેશિયાલિટી',
          message: 'તમારી જરૂરિયાતો વિશે જણાવો',
          submit: 'ડેમો શેડ્યૂલ કરો'
        }
      }
    }
  };

  const t = content[language];

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage);
    setLanguageAnchor(null);
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    console.log('Contact form submitted:', contactForm);
    // Handle form submission
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#ffffff' }}>
      {/* Navigation Header */}
      <AppBar
        position="fixed"
        sx={{
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          color: '#333',
          boxShadow: '0 2px 20px rgba(0,0,0,0.1)'
        }}
      >
        <Toolbar>
          <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#2E7D32', flexGrow: 1 }}>
            KLEEOH
          </Typography>

          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 3, mr: 3 }}>
              <Button color="inherit" onClick={() => scrollToSection('features')}>
                {t.nav.features}
              </Button>
              <Button color="inherit" onClick={() => scrollToSection('pricing')}>
                {t.nav.pricing}
              </Button>
              <Button color="inherit" onClick={() => scrollToSection('contact')}>
                {t.nav.contact}
              </Button>
            </Box>
          )}

          {/* Language Selector */}
          <IconButton
            onClick={(e) => setLanguageAnchor(e.currentTarget)}
            sx={{ mr: 1 }}
          >
            <LanguageIcon />
          </IconButton>
          <Menu
            anchorEl={languageAnchor}
            open={Boolean(languageAnchor)}
            onClose={() => setLanguageAnchor(null)}
          >
            <MenuItem onClick={() => handleLanguageChange('en')}>English</MenuItem>
            <MenuItem onClick={() => handleLanguageChange('hi')}>हिंदी</MenuItem>
            <MenuItem onClick={() => handleLanguageChange('gu')}>ગુજરાતી</MenuItem>
          </Menu>

          {!isMobile && (
            <>
              <Button
                variant="outlined"
                sx={{ mr: 2, borderColor: '#2E7D32', color: '#2E7D32' }}
                onClick={() => scrollToSection('contact')}
              >
                {t.nav.demo}
              </Button>
              <Button
                variant="contained"
                sx={{ backgroundColor: '#2E7D32', '&:hover': { backgroundColor: '#1B5E20' } }}
                component={RouterLink}
                to="/login"
              >
                {t.nav.login}
              </Button>
            </>
          )}

          {isMobile && (
            <IconButton onClick={() => setMobileMenuOpen(true)}>
              <MenuIcon />
            </IconButton>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Menu Drawer */}
      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      >
        <Box sx={{ width: 250, p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#2E7D32' }}>
              KLEEOH
            </Typography>
            <IconButton onClick={() => setMobileMenuOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
          <List>
            <ListItem button onClick={() => { scrollToSection('features'); setMobileMenuOpen(false); }}>
              <ListItemText primary={t.nav.features} />
            </ListItem>
            <ListItem button onClick={() => { scrollToSection('pricing'); setMobileMenuOpen(false); }}>
              <ListItemText primary={t.nav.pricing} />
            </ListItem>
            <ListItem button onClick={() => { scrollToSection('contact'); setMobileMenuOpen(false); }}>
              <ListItemText primary={t.nav.contact} />
            </ListItem>
            <Divider sx={{ my: 1 }} />
            <ListItem button onClick={() => { scrollToSection('contact'); setMobileMenuOpen(false); }}>
              <ListItemText primary={t.nav.demo} />
            </ListItem>
            <ListItem button component={RouterLink} to="/login" onClick={() => setMobileMenuOpen(false)}>
              <ListItemText primary={t.nav.login} />
            </ListItem>
          </List>
        </Box>
      </Drawer>

      {/* Hero Section */}
      <Box
        sx={{
          pt: 12,
          pb: 8,
          background: 'linear-gradient(135deg, #E8F5E8 0%, #F3E5F5 100%)',
          textAlign: 'center'
        }}
      >
        <Container maxWidth="lg">
          <Typography
            variant={isMobile ? "h3" : "h2"}
            sx={{
              fontWeight: 'bold',
              mb: 3,
              color: '#1B5E20',
              lineHeight: 1.2
            }}
          >
            {t.hero.title}
          </Typography>

          <Typography
            variant={isMobile ? "h6" : "h5"}
            sx={{
              mb: 4,
              color: '#424242',
              maxWidth: '800px',
              mx: 'auto',
              lineHeight: 1.4
            }}
          >
            {t.hero.subtitle}
          </Typography>

          <Box sx={{ mb: 4 }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<PlayIcon />}
              sx={{
                backgroundColor: '#2E7D32',
                '&:hover': { backgroundColor: '#1B5E20' },
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
                mr: isMobile ? 0 : 2,
                mb: isMobile ? 2 : 0
              }}
              onClick={() => scrollToSection('contact')}
            >
              {t.hero.cta}
            </Button>
            {!isMobile && (
              <Button
                variant="outlined"
                size="large"
                endIcon={<ArrowIcon />}
                sx={{
                  borderColor: '#2E7D32',
                  color: '#2E7D32',
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem'
                }}
                onClick={() => scrollToSection('features')}
              >
                Explore Features
              </Button>
            )}
          </Box>

          <Typography variant="body2" sx={{ color: '#666', mb: 3 }}>
            {t.hero.trusted}
          </Typography>

          {/* Trust Indicators */}
          <Box sx={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 2 }}>
            {[
              { icon: <SecurityIcon />, text: 'HIPAA Compliant' },
              { icon: <CloudIcon />, text: 'Cloud Secure' },
              { icon: <SupportIcon />, text: '24/7 Support' },
              { icon: <SpeedIcon />, text: 'Fast Setup' }
            ].map((item, index) => (
              <Chip
                key={index}
                icon={item.icon}
                label={item.text}
                variant="outlined"
                sx={{ borderColor: '#2E7D32', color: '#2E7D32' }}
              />
            ))}
          </Box>
        </Container>
      </Box>

      {/* Features Section */}
      <Box id="features" sx={{ py: 8, backgroundColor: '#FAFAFA' }}>
        <Container maxWidth="lg">
          <Typography
            variant="h3"
            sx={{
              textAlign: 'center',
              fontWeight: 'bold',
              mb: 2,
              color: '#1B5E20'
            }}
          >
            {t.features.title}
          </Typography>

          <Typography
            variant="h6"
            sx={{
              textAlign: 'center',
              mb: 6,
              color: '#666',
              maxWidth: '600px',
              mx: 'auto'
            }}
          >
            {t.features.subtitle}
          </Typography>

          <Grid container spacing={4}>
            {t.features.items.map((feature, index) => (
              <Grid item xs={12} md={6} lg={3} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    textAlign: 'center',
                    p: 3,
                    transition: 'transform 0.3s, box-shadow 0.3s',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 12px 40px rgba(0,0,0,0.15)'
                    }
                  }}
                >
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      backgroundColor: '#E8F5E8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2
                    }}
                  >
                    {React.cloneElement(feature.icon, {
                      sx: { fontSize: 32, color: '#2E7D32' }
                    })}
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#666' }}>
                    {feature.desc}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Pricing Section */}
      <Box id="pricing" sx={{ py: 8, backgroundColor: '#ffffff' }}>
        <Container maxWidth="lg">
          <Typography
            variant="h3"
            sx={{
              textAlign: 'center',
              fontWeight: 'bold',
              mb: 2,
              color: '#1B5E20'
            }}
          >
            {t.pricing.title}
          </Typography>

          <Typography
            variant="h6"
            sx={{
              textAlign: 'center',
              mb: 6,
              color: '#666',
              maxWidth: '600px',
              mx: 'auto'
            }}
          >
            {t.pricing.subtitle}
          </Typography>

          <Grid container spacing={4} justifyContent="center">
            {t.pricing.plans.map((plan, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    position: 'relative',
                    border: plan.popular ? '3px solid #2E7D32' : '1px solid #e0e0e0',
                    transition: 'transform 0.3s, box-shadow 0.3s',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 16px 48px rgba(0,0,0,0.15)'
                    }
                  }}
                >
                  {plan.popular && (
                    <Chip
                      label="Most Popular"
                      sx={{
                        position: 'absolute',
                        top: -12,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        backgroundColor: '#2E7D32',
                        color: 'white',
                        fontWeight: 'bold'
                      }}
                    />
                  )}

                  <CardContent sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1 }}>
                      {plan.name}
                    </Typography>

                    <Box sx={{ mb: 2 }}>
                      <Typography
                        variant="h3"
                        component="span"
                        sx={{ fontWeight: 'bold', color: '#2E7D32' }}
                      >
                        {t.pricing.currency}{plan.price}
                      </Typography>
                      <Typography variant="h6" component="span" sx={{ color: '#666' }}>
                        {plan.period}
                      </Typography>
                    </Box>

                    <Typography variant="body2" sx={{ mb: 3, color: '#666' }}>
                      {plan.description}
                    </Typography>

                    <Button
                      variant={plan.popular ? "contained" : "outlined"}
                      fullWidth
                      size="large"
                      sx={{
                        mb: 3,
                        backgroundColor: plan.popular ? '#2E7D32' : 'transparent',
                        borderColor: '#2E7D32',
                        color: plan.popular ? 'white' : '#2E7D32',
                        '&:hover': {
                          backgroundColor: plan.popular ? '#1B5E20' : '#E8F5E8'
                        }
                      }}
                      onClick={() => scrollToSection('contact')}
                    >
                      Get Started
                    </Button>

                    <List dense>
                      {plan.features.map((feature, featureIndex) => (
                        <ListItem key={featureIndex} sx={{ px: 0 }}>
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            <CheckIcon sx={{ color: '#2E7D32', fontSize: 20 }} />
                          </ListItemIcon>
                          <ListItemText
                            primary={feature}
                            primaryTypographyProps={{ fontSize: '0.9rem' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Testimonials Section */}
      <Box sx={{ py: 8, backgroundColor: '#FAFAFA' }}>
        <Container maxWidth="lg">
          <Typography
            variant="h3"
            sx={{
              textAlign: 'center',
              fontWeight: 'bold',
              mb: 6,
              color: '#1B5E20'
            }}
          >
            What Healthcare Leaders Say
          </Typography>

          <Grid container spacing={4}>
            {t.testimonials.map((testimonial, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    p: 3,
                    textAlign: 'center',
                    transition: 'transform 0.3s',
                    '&:hover': { transform: 'translateY(-4px)' }
                  }}
                >
                  <Avatar
                    sx={{
                      width: 64,
                      height: 64,
                      mx: 'auto',
                      mb: 2,
                      backgroundColor: '#2E7D32'
                    }}
                  >
                    {testimonial.name.charAt(0)}
                  </Avatar>

                  <Rating value={testimonial.rating} readOnly sx={{ mb: 2 }} />

                  <Typography variant="body1" sx={{ mb: 3, fontStyle: 'italic' }}>
                    "{testimonial.text}"
                  </Typography>

                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {testimonial.name}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#666' }}>
                    {testimonial.role}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#2E7D32', fontWeight: 'bold' }}>
                    {testimonial.hospital}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Contact Section */}
      <Box id="contact" sx={{ py: 8, backgroundColor: '#ffffff' }}>
        <Container maxWidth="md">
          <Typography
            variant="h3"
            sx={{
              textAlign: 'center',
              fontWeight: 'bold',
              mb: 2,
              color: '#1B5E20'
            }}
          >
            {t.contact.title}
          </Typography>

          <Typography
            variant="h6"
            sx={{
              textAlign: 'center',
              mb: 6,
              color: '#666',
              maxWidth: '600px',
              mx: 'auto'
            }}
          >
            {t.contact.subtitle}
          </Typography>

          <Paper sx={{ p: 4, borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
            <form onSubmit={handleContactSubmit}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label={t.contact.form.name}
                    value={contactForm.name}
                    onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label={t.contact.form.email}
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label={t.contact.form.phone}
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({...contactForm, phone: e.target.value})}
                    required
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label={t.contact.form.organization}
                    value={contactForm.organization}
                    onChange={(e) => setContactForm({...contactForm, organization: e.target.value})}
                    required
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>{t.contact.form.specialty}</InputLabel>
                    <Select
                      value={contactForm.specialty}
                      onChange={(e) => setContactForm({...contactForm, specialty: e.target.value})}
                      label={t.contact.form.specialty}
                    >
                      <MenuItem value="general">General Medicine</MenuItem>
                      <MenuItem value="dental">Dental</MenuItem>
                      <MenuItem value="pharmacy">Pharmacy</MenuItem>
                      <MenuItem value="cardiology">Cardiology</MenuItem>
                      <MenuItem value="orthopedics">Orthopedics</MenuItem>
                      <MenuItem value="pediatrics">Pediatrics</MenuItem>
                      <MenuItem value="gynecology">Gynecology</MenuItem>
                      <MenuItem value="other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label={t.contact.form.message}
                    multiline
                    rows={4}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    startIcon={<ScheduleIcon />}
                    sx={{
                      backgroundColor: '#2E7D32',
                      '&:hover': { backgroundColor: '#1B5E20' },
                      py: 1.5,
                      fontSize: '1.1rem'
                    }}
                  >
                    {t.contact.form.submit}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>

          {/* Quick Contact Options */}
          <Box sx={{ mt: 6, textAlign: 'center' }}>
            <Typography variant="h6" sx={{ mb: 3, color: '#333' }}>
              Or contact us directly:
            </Typography>
            <Grid container spacing={2} justifyContent="center">
              <Grid item>
                <Button
                  variant="outlined"
                  startIcon={<PhoneIcon />}
                  sx={{ borderColor: '#2E7D32', color: '#2E7D32' }}
                >
                  +91 98765 43210
                </Button>
              </Grid>
              <Grid item>
                <Button
                  variant="outlined"
                  startIcon={<EmailIcon />}
                  sx={{ borderColor: '#2E7D32', color: '#2E7D32' }}
                >
                  hello@kleeoh.com
                </Button>
              </Grid>
              <Grid item>
                <Button
                  variant="outlined"
                  startIcon={<WhatsAppIcon />}
                  sx={{ borderColor: '#25D366', color: '#25D366' }}
                >
                  WhatsApp
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* Footer */}
      <Box sx={{ py: 6, backgroundColor: '#1B5E20', color: 'white' }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
                KLEEOH
              </Typography>
              <Typography variant="body2" sx={{ mb: 2, opacity: 0.8 }}>
                India's most advanced medical practice management platform.
                Transforming healthcare delivery with AI-powered insights and comprehensive solutions.
              </Typography>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                Product
              </Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Features</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Pricing</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Security</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>API</Typography>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                Solutions
              </Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>HMS</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Dental</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Pharmacy</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>AI Insights</Typography>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                Support
              </Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Help Center</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Training</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Community</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Contact</Typography>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                Company
              </Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>About</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Careers</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Privacy</Typography>
              <Typography variant="body2" sx={{ mb: 1, opacity: 0.8 }}>Terms</Typography>
            </Grid>
          </Grid>

          <Divider sx={{ my: 4, borderColor: 'rgba(255,255,255,0.2)' }} />

          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              © 2024 Kleeoh. All rights reserved. Made with ❤️ in India for healthcare providers worldwide.
            </Typography>
          </Box>
        </Container>
      </Box>

      {/* Floating Action Button */}
      <Fab
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          backgroundColor: '#25D366',
          '&:hover': { backgroundColor: '#128C7E' }
        }}
        onClick={() => window.open('https://wa.me/919876543210', '_blank')}
      >
        <WhatsAppIcon sx={{ color: 'white' }} />
      </Fab>
    </Box>
  );
};

export default EnterpriseLandingPage;