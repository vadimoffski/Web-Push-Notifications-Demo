import { Injectable, Scope, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { REQUEST } from '@nestjs/core';
import { Model } from 'mongoose';
import { Request } from 'express';
import { Campaign, CampaignDocument, CampaignStatus } from './schemas/campaign.schema';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { RabbitMQBroker } from '../rabbitmq/rabbitmq.broker';
import { AppLoggerService } from '../common/logger/app-logger.service';
import { ErrorService } from '../common/errors/error.service';

@Injectable({ scope: Scope.REQUEST })
export class CampaignService {
  private requestId: string;

  constructor(
    @InjectModel(Campaign.name)
    private campaignModel: Model<CampaignDocument>,
    private rabbitMQBroker: RabbitMQBroker,
    private logger: AppLoggerService,
    private errorService: ErrorService,
    @Inject(REQUEST) private readonly request: Request,
  ) {
    this.requestId = request.requestId || 'no-req-id';
  }

  async createCampaign(createCampaignDto: CreateCampaignDto): Promise<CampaignDocument> {
    this.logger.log(
      `Creating campaign: ${createCampaignDto.name}`,
      'CampaignService',
      this.requestId,
    );

    const campaign = new this.campaignModel({
      ...createCampaignDto,
      scheduledAt: createCampaignDto.scheduledAt
        ? new Date(createCampaignDto.scheduledAt)
        : undefined,
    });

    const savedCampaign = await campaign.save();

    this.logger.log(
      `Campaign saved with ID: ${savedCampaign._id}`,
      'CampaignService',
      this.requestId,
    );

    const delay = createCampaignDto.scheduledAt
      ? new Date(createCampaignDto.scheduledAt).getTime() - Date.now()
      : 0;

    this.logger.log(
      `Publishing campaign to queue with delay: ${delay}ms`,
      'CampaignService',
      this.requestId,
    );

    await this.rabbitMQBroker.publishMessage(
      {
        type: 'process-campaign',
        campaignId: savedCampaign._id.toString(),
        requestId: this.requestId,
      },
      Math.max(0, delay || 0),
    );

    return savedCampaign;
  }

  async findAllCampaigns(): Promise<CampaignDocument[]> {
    return await this.campaignModel.find().sort({ createdAt: -1 }).exec();
  }

  async findCampaignById(id: string): Promise<CampaignDocument> {
    const campaign = await this.campaignModel.findById(id);
    if (!campaign) {
      throw this.errorService.campaignNotFound(id, this.requestId);
    }
    return campaign;
  }

  async pauseCampaign(id: string): Promise<boolean> {
    const campaign = await this.campaignModel.findById(id);

    if (!campaign) {
      throw this.errorService.campaignNotFound(id, this.requestId);
    }

    if (campaign.status !== CampaignStatus.RUNNING) {
      throw this.errorService.campaignInvalidStatus(id, campaign.status, 'pause', this.requestId);
    }

    await this.campaignModel.findByIdAndUpdate(id, {
      status: CampaignStatus.PAUSED,
    });

    return true;
  }

  async resumeCampaign(id: string): Promise<boolean> {
    const campaign = await this.campaignModel.findById(id);

    if (!campaign) {
      throw this.errorService.campaignNotFound(id, this.requestId);
    }

    if (campaign.status !== CampaignStatus.PAUSED) {
      throw this.errorService.campaignInvalidStatus(id, campaign.status, 'resume', this.requestId);
    }

    await this.campaignModel.findByIdAndUpdate(id, {
      status: CampaignStatus.PENDING,
    });

    await this.rabbitMQBroker.publishMessage({
      type: 'process-campaign',
      campaignId: id,
      requestId: this.requestId,
    });

    return true;
  }

  async updateCampaign(id: string, updateData: UpdateCampaignDto): Promise<CampaignDocument> {
    this.logger.log(`Updating campaign: ${id}`, 'CampaignService', this.requestId);

    const campaign = await this.campaignModel.findById(id);
    if (!campaign) {
      throw this.errorService.campaignNotFound(id, this.requestId);
    }

    if (
      campaign.status === CampaignStatus.RUNNING ||
      campaign.status === CampaignStatus.COMPLETED
    ) {
      throw this.errorService.campaignInvalidStatus(id, campaign.status, 'update', this.requestId);
    }

    const updateFields: any = { ...updateData };

    if (updateFields.scheduledAt) {
      updateFields.scheduledAt = new Date(updateFields.scheduledAt);
    }

    const updatedCampaign = await this.campaignModel.findByIdAndUpdate(id, updateFields, {
      new: true,
    });

    if (updateFields.scheduledAt && updatedCampaign.status === CampaignStatus.PENDING) {
      const delay = new Date(updateFields.scheduledAt).getTime() - Date.now();
      this.logger.log(
        `Rescheduling campaign ${id} with new delay: ${delay}ms`,
        'CampaignService',
        this.requestId,
      );

      await this.rabbitMQBroker.publishMessage(
        {
          type: 'process-campaign',
          campaignId: id,
          requestId: this.requestId,
        },
        Math.max(0, delay || 0),
      );
    }

    this.logger.log(`Campaign updated successfully: ${id}`, 'CampaignService', this.requestId);
    return updatedCampaign!;
  }

  async deleteCampaign(id: string): Promise<boolean> {
    this.logger.log(`Deleting campaign: ${id}`, 'CampaignService', this.requestId);

    const campaign = await this.campaignModel.findById(id);
    if (!campaign) {
      throw this.errorService.campaignNotFound(id, this.requestId);
    }

    if (campaign.status === CampaignStatus.RUNNING) {
      throw this.errorService.campaignInvalidStatus(id, campaign.status, 'delete', this.requestId);
    }

    await this.campaignModel.findByIdAndDelete(id);
    this.logger.log(`Campaign deleted successfully: ${id}`, 'CampaignService', this.requestId);
    return true;
  }
}
