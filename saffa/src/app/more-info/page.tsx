'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Package } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';
import { Home, Clock, Plane, MapPin, UtensilsCrossed, Hotel, Calendar, MessageCircle, Download, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

type ItineraryItem = {
  day: string;
  title: string;
  description: string;
};

const MoreInfoPage = () => {
  const searchParams = useSearchParams();
  const packageId = searchParams.get('id');
  const [pkg, setPackage] = useState<Package & { itinerary?: ItineraryItem[]; nightsInMakkah?: number; nightsInMadinah?: number; hotel?: string } | null>(null);
  const [activeTab, setActiveTab] = useState('highlights');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (packageId) {
      const fetchPackage = async () => {
        try {
        const docRef = doc(db, 'packages', packageId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            setPackage({ id: docSnap.id, ...docSnap.data() } as Package & { itinerary?: ItineraryItem[]; nightsInMakkah?: number; nightsInMadinah?: number; hotel?: string });
        } else {
          console.log('No such document!');
          }
        } catch (error) {
          console.error('Error fetching package:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchPackage();
    } else {
      setLoading(false);
    }
  }, [packageId]);

  const handleBookNow = () => {
    if (pkg) {
      const message = `Assalamu'alaikum, I would like to book the ${pkg.name} package.\n\nPackage Details:\n- Price: ₹${pkg.price.toLocaleString()}/person\n- Duration: ${pkg.duration}\n- Distance from Haram: ${pkg.distanceFromHaram}\n- Distance from Masjid e Nabawi: ${pkg.distanceFromMasjidENabawi}${pkg.airlines ? `\n- Airlines: ${pkg.airlines}` : ''}`;
      window.open(`https://wa.me/919990237953?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading package details...</p>
        </div>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Package Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">The package you're looking for doesn't exist.</p>
            <Link href="/">
              <Button>
                <Home className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const scrollToSection = (sectionId: string) => {
    setActiveTab(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="bg-background min-h-screen">
      {/* Header with Home Button */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-foreground">Package Details</h1>
          <Link href="/">
            <Button variant="outline" size="sm">
                    <Home className="mr-2 h-4 w-4" />
                    Home
                </Button>
            </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Hero Section with Image Gallery */}
        <div className="mb-8">
          <div className="relative w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl mb-6">
            {pkg.imageUrls && pkg.imageUrls.length > 0 ? (
              <Carousel className="w-full h-full">
                <CarouselContent className="h-full">
                  {pkg.imageUrls.map((url, index) => (
                    <CarouselItem key={index} className="h-full">
                      <div className="relative w-full h-full">
                        <Image
                          src={url}
                          alt={`${pkg.name} - Image ${index + 1}`}
                          fill
                          className="object-cover"
                          priority={index === 0}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {pkg.imageUrls.length > 1 && (
                  <>
                    <CarouselPrevious className="left-4" />
                    <CarouselNext className="right-4" />
                  </>
                )}
              </Carousel>
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                <p className="text-muted-foreground text-lg">No image available</p>
              </div>
            )}
            
            {/* Badges Overlay */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <Badge variant="default" className="text-sm px-3 py-1">
                {pkg.category}
              </Badge>
              {pkg.duration && (
                <Badge variant="secondary" className="text-sm px-3 py-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {pkg.duration}
                </Badge>
              )}
              {pkg.departureLocation && (
                <Badge variant="secondary" className="text-sm px-3 py-1 flex items-center gap-1">
                  <Plane className="h-3 w-3" />
                  From {pkg.departureLocation}
                </Badge>
              )}
            </div>
          </div>

          {/* Title and Description */}
          <div className="mb-6">
            <h1 className="text-4xl md:text-5xl font-black text-foreground mb-3 leading-tight">
                        {pkg.name}
                      </h1>
            <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl">
                        {pkg.description}
            </p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Calendar className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{pkg.duration}</h3>
                      <p className="text-sm text-muted-foreground">
                        {pkg.nightsInMakkah ? `${pkg.nightsInMakkah} nights in Makkah` : ''}
                        {pkg.nightsInMakkah && pkg.nightsInMadinah ? ', ' : ''}
                        {pkg.nightsInMadinah ? `${pkg.nightsInMadinah} nights in Madinah` : ''}
                        {!pkg.nightsInMakkah && !pkg.nightsInMadinah && 'Complete Umrah journey'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <Hotel className="h-6 w-6 text-primary" />
                </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{pkg.hotel || 'Premium Hotels'}</h3>
                      <p className="text-sm text-muted-foreground">
                        {pkg.distanceFromHaram && `Distance from Haram: ${pkg.distanceFromHaram}`}
                        {pkg.distanceFromHaram && pkg.distanceFromMasjidENabawi && ' • '}
                        {pkg.distanceFromMasjidENabawi && `Distance from Masjid e Nabawi: ${pkg.distanceFromMasjidENabawi}`}
                        {!pkg.distanceFromHaram && !pkg.distanceFromMasjidENabawi && 'Comfortable accommodation'}
                      </p>
              </div>
                  </div>
                </CardContent>
              </Card>

              {pkg.airlines && (
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <Plane className="h-6 w-6 text-primary" />
                </div>
                      <div>
                        <h3 className="font-semibold text-lg mb-1">{pkg.airlines}</h3>
                        <p className="text-sm text-muted-foreground">Round-trip flights included</p>
                  </div>
                </div>
                  </CardContent>
                </Card>
              )}

              {pkg.food && (
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <UtensilsCrossed className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg mb-1">Meals</h3>
                        <p className="text-sm text-muted-foreground">{pkg.food}</p>
                  </div>
                </div>
                  </CardContent>
                </Card>
              )}
                  </div>

            {/* Sticky Tab Navigation */}
            <div className="sticky top-[73px] z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b -mx-4 px-4">
              <div className="flex gap-6 overflow-x-auto">
                {['highlights', 'itinerary', 'inclusions', 'pricing'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => scrollToSection(tab)}
                    className={`flex-shrink-0 py-4 border-b-2 transition-colors ${
                      activeTab === tab
                        ? 'border-primary text-primary font-semibold'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Highlights Section */}
            <section id="highlights" className="scroll-mt-24">
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">Why Pilgrims Choose This Package</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {pkg.introduction && (
                    <p className="text-muted-foreground leading-relaxed">{pkg.introduction}</p>
                  )}
                  {pkg.experience && (
                    <p className="text-muted-foreground leading-relaxed">{pkg.experience}</p>
                  )}
                  {!pkg.introduction && !pkg.experience && (
                    <p className="text-muted-foreground leading-relaxed">
                      This carefully designed Umrah package offers a spiritually focused journey with comfortable accommodations, 
                      guided Ziyarat tours, and reliable on-ground support. Experience the blessings of Umrah with peace of mind, 
                      knowing every detail is taken care of by experienced travel professionals.
                    </p>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold mb-1">Expert Guidance</h4>
                        <p className="text-sm text-muted-foreground">Experienced guides for all Ziyarat tours</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold mb-1">Comfortable Stays</h4>
                        <p className="text-sm text-muted-foreground">Well-located hotels near the Holy Mosques</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold mb-1">Complete Support</h4>
                        <p className="text-sm text-muted-foreground">24/7 assistance throughout your journey</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-semibold mb-1">Transparent Pricing</h4>
                        <p className="text-sm text-muted-foreground">No hidden costs, all-inclusive packages</p>
                      </div>
                </div>
              </div>
                </CardContent>
              </Card>
            </section>

            {/* Itinerary Section */}
            <section id="itinerary" className="scroll-mt-24">
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">Detailed Itinerary</CardTitle>
                </CardHeader>
                <CardContent>
                  {pkg.itinerary && pkg.itinerary.length > 0 ? (
                    <div className="relative pl-8 border-l-2 border-primary/30 space-y-8">
                      {pkg.itinerary.map((item, index) => (
                        <div className="relative" key={index}>
                          <div className="absolute -left-[34px] top-0.5 h-4 w-4 rounded-full bg-primary border-4 border-background"></div>
                          <div className="bg-muted/50 rounded-lg p-4">
                            <h3 className="font-bold text-lg text-foreground mb-2">
                              {item.day}: {item.title}
                            </h3>
                            <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                          </div>
                        </div>
                    ))}
                </div>
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        Detailed itinerary will be shared once you confirm your interest. 
                        Our travel advisor will provide you with a day-by-day schedule tailored to your group.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Inclusions Section */}
            <section id="inclusions" className="scroll-mt-24">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Important Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pkg.notice ? (
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{pkg.notice}</p>
                    ) : (
                      <ul className="space-y-2 text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>Package availability is subject to visa approval and flight confirmation</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>Final pricing may vary based on travel dates and group size</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>All bookings are subject to terms and conditions</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>Please ensure all travel documents are valid</span>
                        </li>
                      </ul>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Transparency & Legal</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pkg.transparencyAndLegal ? (
                      <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{pkg.transparencyAndLegal}</p>
                    ) : (
                      <ul className="space-y-2 text-muted-foreground">
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>All packages are operated by licensed Umrah travel agents</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>Official receipts and documentation provided for all services</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>Visa processing handled by authorized agents</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="text-primary mt-1">•</span>
                          <span>Compliance with all Saudi Arabia travel regulations</span>
                        </li>
                      </ul>
                    )}
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="scroll-mt-24">
              <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-2xl">Package Pricing</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-6">
                    <p className="text-sm text-muted-foreground mb-2">Starting from</p>
                    <p className="text-5xl font-black text-primary mb-4">
                      ₹{pkg.price.toLocaleString()}
                      <span className="text-2xl text-muted-foreground font-normal"> / person</span>
                    </p>
                    <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                      Share your preferred dates and group size on WhatsApp, and we'll confirm the best pricing 
                      and hotel availability for your Umrah journey, in shaa Allah.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      <Button size="lg" onClick={handleBookNow} className="text-lg px-8 py-6">
                        <MessageCircle className="mr-2 h-5 w-5" />
                        Talk to a Travel Advisor
                      </Button>
                      <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                        <Download className="mr-2 h-5 w-5" />
                        Download Brochure
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
          </div>

          {/* Right Column - Booking Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-[73px]">
              <CardHeader>
                <CardTitle>Book This Package</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Price Display */}
                <div className="text-center p-4 bg-primary/10 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Starting from</p>
                  <p className="text-3xl font-black text-primary">
                    ₹{pkg.price.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">per pilgrim</p>
                </div>

                {/* Key Details */}
                <div className="space-y-4">
                  {pkg.distanceFromHaram && (
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold">Distance from Haram</p>
                        <p className="text-sm text-muted-foreground">{pkg.distanceFromHaram}</p>
                      </div>
                    </div>
                  )}
                  {pkg.distanceFromMasjidENabawi && (
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold">Distance from Masjid e Nabawi</p>
                        <p className="text-sm text-muted-foreground">{pkg.distanceFromMasjidENabawi}</p>
                      </div>
                    </div>
                  )}
                  {pkg.food && (
                    <div className="flex items-start gap-3">
                      <UtensilsCrossed className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold">Meals</p>
                        <p className="text-sm text-muted-foreground">{pkg.food}</p>
                      </div>
                    </div>
                  )}
                  {pkg.agentName && (
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold">Operated by</p>
                        <p className="text-sm text-muted-foreground">{pkg.agentName}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* CTA Buttons */}
                <div className="space-y-3 pt-4 border-t">
                  <Button 
                    size="lg" 
                    className="w-full" 
                    onClick={handleBookNow}
                  >
                    <MessageCircle className="mr-2 h-5 w-5" />
                    Book on WhatsApp
                  </Button>
                  <Button 
                    size="lg" 
                    variant="outline" 
                    className="w-full"
                  >
                    <Download className="mr-2 h-5 w-5" />
                    Download Brochure
                  </Button>
                </div>

                {/* Trust Indicators */}
                <div className="pt-4 border-t space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>Licensed Umrah operators</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>24/7 support available</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>Transparent pricing</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            </div>
        </div>
      </div>

      {/* Sticky Bottom CTA Bar */}
      <div className="sticky bottom-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t shadow-lg lg:hidden">
        <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">Starting from</span>
              <span className="text-xl font-bold text-foreground">₹{pkg.price.toLocaleString()}</span>
            </div>
            <Button size="lg" onClick={handleBookNow} className="flex-1">
              <MessageCircle className="mr-2 h-4 w-4" />
              Book Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoreInfoPage;
