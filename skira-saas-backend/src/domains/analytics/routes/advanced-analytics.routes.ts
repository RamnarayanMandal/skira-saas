import { Router } from 'express';
import {
  getAdvancedAnalytics,
  predictUserBehavior,
  detectRealTimeAnomalies,
  getBusinessIntelligence,
  trainCustomModel,
} from '../controllers/advanced-analytics.controller';
import { authMiddleware } from '../../../shared/middlewares/auth';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     AdvancedAnalytics:
 *       type: object
 *       properties:
 *         overview:
 *           type: object
 *           properties:
 *             timeRange:
 *               type: string
 *             dataPoints:
 *               type: object
 *               properties:
 *                 auditLogs:
 *                   type: number
 *                 userSessions:
 *                   type: number
 *                 organizations:
 *                   type: number
 *                 subscriptions:
 *                   type: number
 *         userBehavior:
 *           type: object
 *           properties:
 *             totalUsersAnalyzed:
 *               type: number
 *             behaviorSegments:
 *               type: object
 *             insights:
 *               type: array
 *               items:
 *                 type: string
 *         anomalies:
 *           type: object
 *           properties:
 *             totalAnomalies:
 *               type: number
 *             criticalAnomalies:
 *               type: array
 *             recommendations:
 *               type: array
 *               items:
 *                 type: string
 *         predictions:
 *           type: object
 *           properties:
 *             churn:
 *               type: object
 *             growth:
 *               type: object
 *             security:
 *               type: object
 */

/**
 * @swagger
 * /advanced-analytics:
 *   get:
 *     tags: [Advanced Analytics]
 *     summary: Get ML-powered comprehensive analytics dashboard
 *     description: |
 *       Provides machine learning powered insights including:
 *       - User behavior analysis and segmentation
 *       - Real-time anomaly detection
 *       - Predictive analytics for churn and growth
 *       - Security risk assessment
 *       - Business intelligence metrics
 *       - AI-generated recommendations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: timeRange
 *         schema:
 *           type: string
 *           enum: [7d, 30d, 90d, 1y]
 *           default: 30d
 *         description: Time range for analysis
 *       - in: query
 *         name: organizationId
 *         schema:
 *           type: string
 *         description: Filter by specific organization
 *       - in: query
 *         name: analysisType
 *         schema:
 *           type: string
 *           enum: [comprehensive, security, business, user_behavior]
 *           default: comprehensive
 *         description: Type of analysis to perform
 *     responses:
 *       200:
 *         description: Advanced analytics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/AdvancedAnalytics'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/', authMiddleware, getAdvancedAnalytics);

/**
 * @swagger
 * /advanced-analytics/predict-user-behavior:
 *   get:
 *     tags: [Advanced Analytics]
 *     summary: Predict user behavior using ML models
 *     description: |
 *       Uses machine learning to predict user behavior patterns:
 *       - Churn probability prediction
 *       - Engagement level forecasting
 *       - Usage pattern analysis
 *       - Personalization recommendations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: targetUserId
 *         schema:
 *           type: string
 *         description: Specific user ID for prediction
 *       - in: query
 *         name: predictionType
 *         schema:
 *           type: string
 *           enum: [churn, engagement, usage, conversion]
 *           default: churn
 *         description: Type of prediction to generate
 *       - in: query
 *         name: timeHorizon
 *         schema:
 *           type: string
 *           enum: [7d, 30d, 90d]
 *           default: 30d
 *         description: Prediction time horizon
 *     responses:
 *       200:
 *         description: User behavior prediction generated
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         predictionType:
 *                           type: string
 *                         timeHorizon:
 *                           type: string
 *                         churnProbability:
 *                           type: number
 *                           minimum: 0
 *                           maximum: 100
 *                         confidenceLevel:
 *                           type: number
 *                           minimum: 0
 *                           maximum: 100
 *                         factors:
 *                           type: array
 *                           items:
 *                             type: string
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/predict-user-behavior', authMiddleware, predictUserBehavior);

/**
 * @swagger
 * /advanced-analytics/real-time-anomalies:
 *   get:
 *     tags: [Advanced Analytics]
 *     summary: Detect real-time anomalies using ML algorithms
 *     description: |
 *       Real-time anomaly detection using machine learning:
 *       - Behavioral anomaly detection
 *       - Traffic pattern analysis
 *       - Security threat identification
 *       - Performance anomaly detection
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: threshold
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *           default: medium
 *         description: Anomaly detection sensitivity
 *       - in: query
 *         name: timeWindow
 *         schema:
 *           type: string
 *           enum: [15m, 1h, 6h, 24h]
 *           default: 1h
 *         description: Time window for analysis
 *     responses:
 *       200:
 *         description: Real-time anomalies detected
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         timeWindow:
 *                           type: string
 *                         threshold:
 *                           type: string
 *                         anomalies:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               type:
 *                                 type: string
 *                               severity:
 *                                 type: string
 *                               detectedAt:
 *                                 type: string
 *                                 format: date-time
 *                         summary:
 *                           type: object
 *                           properties:
 *                             totalEvents:
 *                               type: number
 *                             anomaliesDetected:
 *                               type: number
 *                             riskLevel:
 *                               type: string
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/real-time-anomalies', authMiddleware, detectRealTimeAnomalies);

/**
 * @swagger
 * /advanced-analytics/business-intelligence:
 *   get:
 *     tags: [Advanced Analytics]
 *     summary: Get AI-powered business intelligence insights
 *     description: |
 *       Advanced business intelligence using machine learning:
 *       - Revenue prediction and analysis
 *       - Customer segmentation insights
 *       - Market trend analysis
 *       - Performance optimization recommendations
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: metric
 *         schema:
 *           type: string
 *           enum: [revenue, growth, retention, conversion]
 *           default: revenue
 *         description: Primary metric for analysis
 *       - in: query
 *         name: timeRange
 *         schema:
 *           type: string
 *           enum: [30d, 90d, 1y]
 *           default: 30d
 *         description: Time range for business analysis
 *       - in: query
 *         name: breakdown
 *         schema:
 *           type: string
 *           enum: [daily, weekly, monthly]
 *           default: monthly
 *         description: Data breakdown granularity
 *     responses:
 *       200:
 *         description: Business intelligence retrieved
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         metric:
 *                           type: string
 *                         breakdown:
 *                           type: string
 *                         data:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               period:
 *                                 type: string
 *                               value:
 *                                 type: number
 *                               growth:
 *                                 type: number
 *                         summary:
 *                           type: object
 *                           properties:
 *                             total:
 *                               type: number
 *                             growth:
 *                               type: number
 *                             trend:
 *                               type: string
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/business-intelligence', authMiddleware, getBusinessIntelligence);

/**
 * @swagger
 * /advanced-analytics/train-model:
 *   post:
 *     tags: [Advanced Analytics]
 *     summary: Train custom ML model (Super Admin only)
 *     description: |
 *       Train custom machine learning models for specific use cases:
 *       - Anomaly detection models
 *       - User churn prediction models
 *       - Fraud detection models
 *       - Recommendation system models
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - modelType
 *             properties:
 *               modelType:
 *                 type: string
 *                 enum: [anomaly_detection, user_churn, fraud_detection, recommendation]
 *                 description: Type of ML model to train
 *               trainingData:
 *                 type: array
 *                 description: Training dataset
 *               parameters:
 *                 type: object
 *                 description: Model training parameters
 *                 properties:
 *                   epochs:
 *                     type: integer
 *                     default: 100
 *                   learningRate:
 *                     type: number
 *                     default: 0.001
 *                   batchSize:
 *                     type: integer
 *                     default: 32
 *     responses:
 *       200:
 *         description: ML model training completed
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         modelId:
 *                           type: string
 *                         type:
 *                           type: string
 *                         status:
 *                           type: string
 *                         accuracy:
 *                           type: number
 *                           minimum: 0
 *                           maximum: 100
 *                         trainingTime:
 *                           type: number
 *                         dataPointsUsed:
 *                           type: number
 *       400:
 *         description: Invalid model type or parameters
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/train-model', authMiddleware, trainCustomModel);

export default router;
