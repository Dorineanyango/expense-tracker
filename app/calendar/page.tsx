'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/dashboard-layout'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, DollarSign, Wallet, Clock, TrendingDown, TrendingUp } from 'lucide-react'
import LoadingSpinner from '@/components/loading-spinner'

interface CalendarEvent {
  id: string
  type: 'expense' | 'income' | 'recurring'
  date: string
  amount: number
  description: string
  category?: string
  source?: string
}

export default function CalendarPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  useEffect(() => {
    fetchCalendarData()
  }, [currentDate])

  const fetchCalendarData = async () => {
    try {
      const response = await fetch('/api/auth/check')
      if (!response.ok) {
        router.push('/')
        return
      }

      const year = currentDate.getFullYear()
      const month = currentDate.getMonth() + 1

      // Fetch all data for the current month
      const [expensesRes, incomeRes, recurringRes] = await Promise.all([
        fetch(`/api/expenses?month=${year}-${month.toString().padStart(2, '0')}`),
        fetch(`/api/income?month=${year}-${month.toString().padStart(2, '0')}`),
        fetch(`/api/recurring-expenses`),
      ])

      const allEvents: CalendarEvent[] = []

      if (expensesRes.ok) {
        const expenses = await expensesRes.json()
        expenses.forEach((exp: any) => {
          allEvents.push({
            id: exp.id,
            type: 'expense',
            date: exp.date,
            amount: exp.amount,
            description: exp.description,
            category: exp.category,
          })
        })
      }

      if (incomeRes.ok) {
        const incomes = await incomeRes.json()
        incomes.forEach((inc: any) => {
          allEvents.push({
            id: inc.id,
            type: 'income',
            date: inc.date,
            amount: inc.amount,
            description: inc.description,
            source: inc.source,
          })
        })
      }

      if (recurringRes.ok) {
        const recurring = await recurringRes.json()
        recurring
          .filter((r: any) => r.isActive)
          .forEach((rec: any) => {
            const nextDue = new Date(rec.nextDueDate)
            if (
              nextDue.getMonth() === currentDate.getMonth() &&
              nextDue.getFullYear() === currentDate.getFullYear()
            ) {
              allEvents.push({
                id: rec.id,
                type: 'recurring',
                date: rec.nextDueDate,
                amount: rec.amount,
                description: rec.description,
                category: rec.category,
              })
            }
          })
      }

      setEvents(allEvents)
    } catch (error) {
      console.error('Error fetching calendar data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    return new Date(year, month, 1).getDay()
  }

  const getEventsForDate = (day: number) => {
    const dateStr = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day
    ).toISOString().split('T')[0]

    return events.filter((event) => event.date.startsWith(dateStr))
  }

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const goToToday = () => {
    setCurrentDate(new Date())
    setSelectedDate(new Date())
  }

  const daysInMonth = getDaysInMonth(currentDate)
  const firstDay = getFirstDayOfMonth(currentDate)
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })

  const calendarDays = []
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null)
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day)
  }

  const selectedEvents = selectedDate ? getEventsForDate(selectedDate.getDate()) : []

  const monthStats = {
    totalIncome: events.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0),
    totalExpenses: events.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0),
    upcomingRecurring: events.filter(e => e.type === 'recurring').length,
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <LoadingSpinner message="Loading calendar..." />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Financial Calendar</h1>
            <p className="text-slate-400 mt-1">Track all your financial events</p>
          </div>
          <Button type="button" onClick={goToToday} variant="outline">
            <CalendarIcon className="w-4 h-4 mr-2" />
            Today
          </Button>
        </div>

        {/* Month Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Month Income</p>
                <p className="text-3xl font-bold text-white mt-2">${monthStats.totalIncome.toFixed(0)}</p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-400" />
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Month Expenses</p>
                <p className="text-3xl font-bold text-white mt-2">${monthStats.totalExpenses.toFixed(0)}</p>
              </div>
              <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-red-400" />
              </div>
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-slate-400 text-sm font-medium">Upcoming Bills</p>
                <p className="text-3xl font-bold text-white mt-2">{monthStats.upcomingRecurring}</p>
              </div>
              <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-400" />
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <Card className="bg-slate-800 border-slate-700 p-6 lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">{monthName}</h2>
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={previousMonth}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={nextMonth}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center text-sm font-semibold text-slate-400 p-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} className="aspect-square" />
                }

                const dayEvents = getEventsForDate(day)
                const isToday =
                  day === new Date().getDate() &&
                  currentDate.getMonth() === new Date().getMonth() &&
                  currentDate.getFullYear() === new Date().getFullYear()
                const isSelected =
                  selectedDate &&
                  day === selectedDate.getDate() &&
                  currentDate.getMonth() === selectedDate.getMonth() &&
                  currentDate.getFullYear() === selectedDate.getFullYear()

                return (
                  <button
                    type="button"
                    key={day}
                    onClick={() =>
                      setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))
                    }
                    className={`aspect-square p-2 rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-blue-600 border-blue-500'
                        : isToday
                        ? 'bg-slate-700 border-blue-500'
                        : 'bg-slate-900 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    <div className="text-sm font-semibold text-white mb-1">{day}</div>
                    <div className="flex flex-col gap-1">
                      {dayEvents.slice(0, 3).map((event, i) => (
                        <div
                          key={i}
                          className={`h-1 rounded-full ${
                            event.type === 'income'
                              ? 'bg-green-400'
                              : event.type === 'expense'
                              ? 'bg-red-400'
                              : 'bg-orange-400'
                          }`}
                        />
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-xs text-slate-400">+{dayEvents.length - 3}</div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-6 mt-6 pt-6 border-t border-slate-700">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <span className="text-sm text-slate-300">Income</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <span className="text-sm text-slate-300">Expense</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-400" />
                <span className="text-sm text-slate-300">Recurring</span>
              </div>
            </div>
          </Card>

          {/* Events List */}
          <Card className="bg-slate-800 border-slate-700 p-6">
            <h3 className="text-lg font-bold text-white mb-4">
              {selectedDate
                ? `Events on ${selectedDate.toLocaleDateString('default', {
                    month: 'short',
                    day: 'numeric',
                  })}`
                : 'Select a date'}
            </h3>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {selectedEvents.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-8">No events on this day</p>
              ) : (
                selectedEvents.map((event) => (
                  <div
                    key={event.id}
                    className={`p-4 rounded-lg border ${
                      event.type === 'income'
                        ? 'bg-green-500/10 border-green-500/20'
                        : event.type === 'expense'
                        ? 'bg-red-500/10 border-red-500/20'
                        : 'bg-orange-500/10 border-orange-500/20'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {event.type === 'income' ? (
                          <Wallet className="w-4 h-4 text-green-400" />
                        ) : event.type === 'expense' ? (
                          <DollarSign className="w-4 h-4 text-red-400" />
                        ) : (
                          <Clock className="w-4 h-4 text-orange-400" />
                        )}
                        <span className="text-xs font-semibold text-slate-400 uppercase">
                          {event.type === 'recurring' ? 'Bill Due' : event.type}
                        </span>
                      </div>
                      <span
                        className={`text-lg font-bold ${
                          event.type === 'income' ? 'text-green-400' : 'text-white'
                        }`}
                      >
                        ${event.amount.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-white font-medium mb-1">{event.description}</p>
                    <p className="text-slate-400 text-sm">
                      {event.category || event.source || 'Uncategorized'}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
